import {
  AccountRole,
  address,
  appendTransactionMessageInstructions,
  assertIsSignature,
  assertIsTransactionMessageWithSingleSendingSigner,
  compileTransactionMessage,
  createTransactionMessage,
  getAddressDecoder,
  getAddressEncoder,
  getBase58Decoder,
  getBase64Decoder,
  getBase64Encoder,
  getCompiledTransactionMessageEncoder,
  getProgramDerivedAddress,
  pipe,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signAndSendTransactionMessageWithSigners,
  type Address,
  type Base58EncodedBytes,
  type Instruction,
  type TransactionMessageBytesBase64,
  type TransactionSendingSigner,
} from '@solana/kit'
import type { Account } from '@wallet-ui/react-native-kit'

import type { SolanaClient } from '@/features/cluster/data-access/create-solana-client'
import { assertCanPayTransactionFee } from '@/features/wallet/util/assert-can-pay-transaction-fee'

export const SAFELOCK_PROGRAM_ID = address('9b9JDAhacTsWhrXCJJoQN2dt3FfbjWtXB4qr868iktCn')
const SYSTEM_PROGRAM_ID = address('11111111111111111111111111111111')
const SAFELOCK_SEED = new TextEncoder().encode('safelock')

// Exact Anchor 1.2.2 discriminators verified from programs/owoda_safelock/idl/owoda_safelock.json
const DISC_CREATE_LOCK = Uint8Array.from([171, 216, 92, 167, 165, 8, 153, 90])
const DISC_DEPOSIT_LOCK = Uint8Array.from([90, 43, 86, 52, 220, 191, 182, 1])
const DISC_WITHDRAW_LOCK = Uint8Array.from([81, 157, 253, 160, 94, 29, 90, 143])
const DISC_SOL_SAFELOCK = Uint8Array.from([162, 167, 26, 21, 174, 209, 3, 176])

const SAFELOCK_ACCOUNT_SIZE = 113n

export interface OnChainSafeLock {
  pda: string
  owner: string
  vaultId: bigint
  label: string
  targetNgn: number
  depositedLamports: bigint
  totalLamports: bigint
  createdAt: number
  unlockAt: number
  bump: number
}

function u64Le(value: bigint): Uint8Array {
  const buf = new ArrayBuffer(8)
  new DataView(buf).setBigUint64(0, value, true)
  return new Uint8Array(buf)
}

function i64Le(value: bigint): Uint8Array {
  const buf = new ArrayBuffer(8)
  new DataView(buf).setBigInt64(0, value, true)
  return new Uint8Array(buf)
}

function u32Le(value: number): Uint8Array {
  const buf = new ArrayBuffer(4)
  new DataView(buf).setUint32(0, value, true)
  return new Uint8Array(buf)
}

function concatBytes(...chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((acc, c) => acc + c.length, 0)
  const out = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    out.set(chunk, offset)
    offset += chunk.length
  }
  return out
}

export async function deriveSafeLockPda(owner: Address, vaultId: bigint): Promise<[Address, number]> {
  const ownerBytes = getAddressEncoder().encode(owner)
  const [pda, bump] = await getProgramDerivedAddress({
    programAddress: SAFELOCK_PROGRAM_ID,
    seeds: [SAFELOCK_SEED, ownerBytes, u64Le(vaultId)],
  })
  return [pda, bump]
}

function decodeSafeLockAccount(pda: string, bytes: Uint8Array, totalLamports: bigint): OnChainSafeLock | null {
  if (bytes.length < 113) return null
  for (let i = 0; i < 8; i++) {
    if (bytes[i] !== DISC_SOL_SAFELOCK[i]) return null
  }
  const owner = getAddressDecoder().decode(bytes.subarray(8, 40))
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const vaultId = view.getBigUint64(40, true)

  const labelSlice = bytes.subarray(48, 80)
  const zeroIdx = labelSlice.indexOf(0)
  const rawLabel = new TextDecoder().decode(zeroIdx >= 0 ? labelSlice.subarray(0, zeroIdx) : labelSlice)
  const label = rawLabel.trim() || 'SafeLock Vault'

  const targetNgn = Number(view.getBigUint64(80, true))
  const depositedLamports = view.getBigUint64(88, true)
  const createdAt = Number(view.getBigInt64(96, true))
  const unlockAt = Number(view.getBigInt64(104, true))
  const bump = bytes[112] ?? 0

  return {
    pda,
    owner,
    vaultId,
    label,
    targetNgn,
    depositedLamports,
    totalLamports,
    createdAt,
    unlockAt,
    bump,
  }
}

export async function fetchUserSafeLocks(
  client: SolanaClient,
  ownerAddress: string,
): Promise<OnChainSafeLock[]> {
  const accounts = await client.rpc
    .getProgramAccounts(SAFELOCK_PROGRAM_ID, {
      encoding: 'base64',
      commitment: 'confirmed',
      filters: [
        { dataSize: SAFELOCK_ACCOUNT_SIZE },
        {
          memcmp: {
            offset: 8n,
            bytes: ownerAddress as unknown as Base58EncodedBytes,
            encoding: 'base58',
          },
        },
      ],
    })
    .send()

  const base64Encoder = getBase64Encoder()
  const vaults: OnChainSafeLock[] = []

  for (const item of accounts) {
    const rawData = item.account.data
    const base64Str = Array.isArray(rawData) ? rawData[0] : ''
    if (!base64Str) continue
    const bytes = new Uint8Array(base64Encoder.encode(base64Str))
    const decoded = decodeSafeLockAccount(
      String(item.pubkey),
      bytes,
      BigInt(item.account.lamports),
    )
    if (decoded) {
      vaults.push(decoded)
    }
  }

  return vaults.sort((a, b) => b.createdAt - a.createdAt)
}

async function confirmSignatureOnChain({
  client,
  lastValidBlockHeight,
  signature,
}: {
  client: SolanaClient
  lastValidBlockHeight: bigint
  signature: string
}): Promise<string> {
  assertIsSignature(signature)
  let expired = false
  let consecutiveNetworkErrors = 0

  for (let i = 0; i < 30; i++) {
    try {
      const {
        value: [status],
      } = await client.rpc.getSignatureStatuses([signature]).send()
      consecutiveNetworkErrors = 0

      if (status?.err) {
        throw new Error(`SafeLock transaction failed on chain: ${JSON.stringify(status.err)}`)
      }
      if (status?.confirmationStatus === 'confirmed' || status?.confirmationStatus === 'finalized') {
        return signature
      }
      if (expired) {
        throw new Error('Transaction was not confirmed before its blockhash expired.')
      }

      if (i > 0 && i % 4 === 0) {
        const currentHeight = await client.rpc.getBlockHeight({ commitment: 'confirmed' }).send()
        expired = currentHeight > lastValidBlockHeight
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      if (msg.includes('SafeLock transaction failed on chain') || msg.includes('blockhash expired')) {
        throw err
      }
      consecutiveNetworkErrors += 1
      if (consecutiveNetworkErrors >= 5) {
        return signature
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 1200))
  }

  return signature
}

async function signSendAndConfirmInstruction({
  account,
  client,
  getTransactionSigner,
  instruction,
  extraRequiredLamports = 0n,
}: {
  account: Account
  client: SolanaClient
  getTransactionSigner: (addr: Address, minContextSlot: bigint) => TransactionSendingSigner
  instruction: Instruction
  extraRequiredLamports?: bigint
}): Promise<string> {
  const { value: latestBlockhash } = await client.rpc
    .getLatestBlockhash({ commitment: 'confirmed' })
    .send()

  // Pass 0n for minContextSlot so wallets (e.g. Phantom on Devnet) do not stall when their RPC lags by 1-2 slots
  const signer = getTransactionSigner(account.address, 0n)
  const message = pipe(
    createTransactionMessage({ version: 0 }),
    (txMsg) => setTransactionMessageFeePayerSigner(signer, txMsg),
    (txMsg) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, txMsg),
    (txMsg) => appendTransactionMessageInstructions([instruction], txMsg),
  )

  assertIsTransactionMessageWithSingleSendingSigner(message)

  const encodedMessage = getCompiledTransactionMessageEncoder().encode(compileTransactionMessage(message))
  const [{ value: balance }, { value: fee }] = await Promise.all([
    client.rpc.getBalance(signer.address, { commitment: 'confirmed' }).send(),
    client.rpc
      .getFeeForMessage(getBase64Decoder().decode(encodedMessage) as TransactionMessageBytesBase64, {
        commitment: 'confirmed',
      })
      .send(),
  ])

  assertCanPayTransactionFee({ balance, fee })
  if (extraRequiredLamports > 0n && fee !== null && balance < extraRequiredLamports + fee) {
    throw new Error('Insufficient SOL balance to cover SafeLock deposit, rent, and network fee.')
  }

  const signatureBytes = await signAndSendTransactionMessageWithSigners(message)
  const txSignature = getBase58Decoder().decode(signatureBytes)
  if (!txSignature) {
    throw new Error('Wallet did not return a transaction signature.')
  }

  await confirmSignatureOnChain({
    client,
    lastValidBlockHeight: latestBlockhash.lastValidBlockHeight,
    signature: txSignature,
  })

  return txSignature
}

export async function executeCreateSafeLock(params: {
  account: Account
  client: SolanaClient
  getTransactionSigner: (addr: Address, minContextSlot: bigint) => TransactionSendingSigner
  label: string
  targetNgn: number
  unlockAtSeconds: number
  initialLamports: bigint
}): Promise<{ signature: string; vaultPda: string; vaultId: bigint }> {
  const cleanLabel = params.label.trim().slice(0, 32)
  const labelBytes = new TextEncoder().encode(cleanLabel)
  if (labelBytes.length === 0 || labelBytes.length > 32) {
    throw new Error('Vault label must be between 1 and 32 characters.')
  }

  const vaultId = BigInt(Date.now())
  const [vaultPda] = await deriveSafeLockPda(params.account.address, vaultId)

  const data = concatBytes(
    DISC_CREATE_LOCK,
    u64Le(vaultId),
    u32Le(labelBytes.length),
    labelBytes,
    u64Le(BigInt(Math.max(0, Math.round(params.targetNgn)))),
    i64Le(BigInt(Math.floor(params.unlockAtSeconds))),
    u64Le(params.initialLamports),
  )

  const instruction: Instruction = {
    programAddress: SAFELOCK_PROGRAM_ID,
    accounts: [
      { address: params.account.address, role: AccountRole.WRITABLE_SIGNER },
      { address: vaultPda, role: AccountRole.WRITABLE },
      { address: SYSTEM_PROGRAM_ID, role: AccountRole.READONLY },
    ],
    data,
  }

  // Account rent (~0.0017 SOL) + locked deposit
  const signature = await signSendAndConfirmInstruction({
    account: params.account,
    client: params.client,
    getTransactionSigner: params.getTransactionSigner,
    instruction,
    extraRequiredLamports: params.initialLamports + 2_000_000n,
  })

  return { signature, vaultPda: String(vaultPda), vaultId }
}

export async function executeDepositSafeLock(params: {
  account: Account
  client: SolanaClient
  getTransactionSigner: (addr: Address, minContextSlot: bigint) => TransactionSendingSigner
  vaultPda: string
  amountLamports: bigint
}): Promise<{ signature: string }> {
  const data = concatBytes(DISC_DEPOSIT_LOCK, u64Le(params.amountLamports))

  const instruction: Instruction = {
    programAddress: SAFELOCK_PROGRAM_ID,
    accounts: [
      { address: params.account.address, role: AccountRole.WRITABLE_SIGNER },
      { address: address(params.vaultPda), role: AccountRole.WRITABLE },
      { address: SYSTEM_PROGRAM_ID, role: AccountRole.READONLY },
    ],
    data,
  }

  const signature = await signSendAndConfirmInstruction({
    account: params.account,
    client: params.client,
    getTransactionSigner: params.getTransactionSigner,
    instruction,
    extraRequiredLamports: params.amountLamports,
  })

  return { signature }
}

export async function executeWithdrawSafeLock(params: {
  account: Account
  client: SolanaClient
  getTransactionSigner: (addr: Address, minContextSlot: bigint) => TransactionSendingSigner
  vaultPda: string
}): Promise<{ signature: string }> {
  const instruction: Instruction = {
    programAddress: SAFELOCK_PROGRAM_ID,
    accounts: [
      { address: params.account.address, role: AccountRole.WRITABLE_SIGNER },
      { address: address(params.vaultPda), role: AccountRole.WRITABLE },
    ],
    data: DISC_WITHDRAW_LOCK,
  }

  const signature = await signSendAndConfirmInstruction({
    account: params.account,
    client: params.client,
    getTransactionSigner: params.getTransactionSigner,
    instruction,
  })

  return { signature }
}
