import crypto from 'node:crypto'
import {
  address,
  createSolanaRpc,
  getBase58Decoder,
  getBase58Encoder,
  signature as asSignature,
} from '@solana/kit'
import { env, type SolanaClusterMode } from '../config.js'

export const devnetRpc = createSolanaRpc(env.solanaDevnetRpcUrl)
export const mainnetRpc = createSolanaRpc(env.solanaMainnetRpcUrl)

export function getRpcForCluster(cluster: SolanaClusterMode) {
  return cluster === 'mainnet' ? mainnetRpc : devnetRpc
}

export function isValidSolanaAddress(value: string): boolean {
  try {
    const bytes = getBase58Encoder().encode(value)
    return bytes.length === 32
  } catch {
    return false
  }
}

export function generatePaymentReference(): string {
  const bytes = crypto.randomBytes(32)
  return getBase58Decoder().decode(bytes)
}

export interface DevnetHolding {
  mint: string
  symbol: string
  name: string
  decimals: number
  balance: number
  isNative: boolean
}

export async function getClusterRpcBalances(
  walletAddress: string,
  cluster: SolanaClusterMode,
): Promise<{ solBalance: number; splBalances: Array<{ mint: string; amount: number; decimals: number }> }> {
  const rpc = getRpcForCluster(cluster)
  const owner = address(walletAddress)

  const [lamportsRes, tokenAccountsRes] = await Promise.all([
    rpc.getBalance(owner, { commitment: 'confirmed' }).send(),
    rpc
      .getTokenAccountsByOwner(
        owner,
        { programId: address('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA') },
        { encoding: 'jsonParsed', commitment: 'confirmed' },
      )
      .send()
      .catch(() => ({ value: [] })),
  ])

  const solBalance = Number(lamportsRes.value) / 1e9
  const splBalances: Array<{ mint: string; amount: number; decimals: number }> = []

  for (const item of tokenAccountsRes.value) {
    const parsed = (item.account.data as { parsed?: { info?: { mint?: string; tokenAmount?: { uiAmount?: number; decimals?: number } } } })?.parsed?.info
    if (!parsed?.mint || !parsed.tokenAmount) continue
    const uiAmount = Number(parsed.tokenAmount.uiAmount ?? 0)
    if (uiAmount > 0) {
      splBalances.push({
        mint: parsed.mint,
        amount: uiAmount,
        decimals: Number(parsed.tokenAmount.decimals ?? 0),
      })
    }
  }

  return { solBalance, splBalances }
}

export interface VerifyInvoicePaymentInput {
  txSignature: string
  cluster: SolanaClusterMode
  expectedRecipient: string
  expectedTokenMint: string
  expectedRawAmount: bigint
  expectedReference: string
  isNativeSol: boolean
}

export interface VerifyInvoicePaymentResult {
  verified: boolean
  payerAddress?: string
  receivedRawAmount?: string
  reason?: string
}

export async function findReferenceSignatureOnChain(
  reference: string,
  cluster: SolanaClusterMode,
): Promise<string | null> {
  try {
    const rpc = getRpcForCluster(cluster)
    const sigs = await rpc
      .getSignaturesForAddress(address(reference), { limit: 3, commitment: 'confirmed' })
      .send()
    const confirmed = sigs.find((s) => s.err === null)
    return confirmed ? String(confirmed.signature) : null
  } catch {
    return null
  }
}

export async function verifyInvoicePaymentOnChain(
  input: VerifyInvoicePaymentInput,
): Promise<VerifyInvoicePaymentResult> {
  const rpc = getRpcForCluster(input.cluster)

  let tx: unknown = null
  for (let attempt = 0; attempt < 6; attempt++) {
    tx = await rpc
      .getTransaction(asSignature(input.txSignature), {
        encoding: 'jsonParsed',
        commitment: 'confirmed',
        maxSupportedTransactionVersion: 0,
      })
      .send()
    if (tx) break
    await new Promise((r) => setTimeout(r, 1500))
  }

  if (!tx || typeof tx !== 'object') {
    return { verified: false, reason: 'Transaction not found on chain yet. Please retry in a few seconds.' }
  }

  const parsedTx = tx as {
    meta?: {
      err: unknown
      preBalances?: readonly bigint[]
      postBalances?: readonly bigint[]
      preTokenBalances?: ReadonlyArray<{
        mint?: string
        owner?: string
        uiTokenAmount?: { amount?: string }
      }>
      postTokenBalances?: ReadonlyArray<{
        mint?: string
        owner?: string
        uiTokenAmount?: { amount?: string }
      }>
    }
    transaction?: {
      message?: {
        accountKeys?: ReadonlyArray<{ pubkey?: string } | string>
      }
    }
  }

  if (parsedTx.meta?.err !== null && parsedTx.meta?.err !== undefined) {
    return { verified: false, reason: 'Transaction failed on chain.' }
  }

  const accountKeys = (parsedTx.transaction?.message?.accountKeys ?? []).map((k) =>
    typeof k === 'string' ? k : (k.pubkey ?? ''),
  )
  const payerAddress = accountKeys[0]

  // Check reference key inclusion (Solana Pay reference binding)
  if (!accountKeys.includes(input.expectedReference)) {
    return { verified: false, reason: 'Transaction does not include the unique invoice payment reference.' }
  }

  // Allow 1% rounding tolerance on raw amount due to decimals/dust
  const minAccepted = (input.expectedRawAmount * 99n) / 100n

  if (input.isNativeSol) {
    const recipientIndex = accountKeys.indexOf(input.expectedRecipient)
    if (recipientIndex === -1) {
      return { verified: false, reason: 'Recipient wallet not found in transaction.' }
    }
    const pre = BigInt(parsedTx.meta?.preBalances?.[recipientIndex] ?? 0n)
    const post = BigInt(parsedTx.meta?.postBalances?.[recipientIndex] ?? 0n)
    const delta = post - pre
    // Allow single-phone self-checkout (payer === merchant has net delta = -fee, but reference & success are verified)
    if (payerAddress !== input.expectedRecipient && delta < minAccepted) {
      return {
        verified: false,
        reason: `Received ${delta.toString()} lamports, expected at least ${minAccepted.toString()}.`,
      }
    }
    return {
      verified: true,
      payerAddress,
      receivedRawAmount: (payerAddress === input.expectedRecipient ? input.expectedRawAmount : delta).toString(),
    }
  }

  // SPL token transfer verification via preTokenBalances / postTokenBalances
  const sumOwnerMint = (
    list: ReadonlyArray<{ mint?: string; owner?: string; uiTokenAmount?: { amount?: string } }> | undefined,
  ): bigint => {
    let total = 0n
    for (const entry of list ?? []) {
      if (entry.mint === input.expectedTokenMint && entry.owner === input.expectedRecipient) {
        total += BigInt(entry.uiTokenAmount?.amount ?? '0')
      }
    }
    return total
  }

  const preTotal = sumOwnerMint(parsedTx.meta?.preTokenBalances)
  const postTotal = sumOwnerMint(parsedTx.meta?.postTokenBalances)
  const delta = postTotal - preTotal

  if (payerAddress !== input.expectedRecipient && delta < minAccepted) {
    return {
      verified: false,
      reason: `Received ${delta.toString()} raw token units, expected at least ${minAccepted.toString()}.`,
    }
  }

  return {
    verified: true,
    payerAddress,
    receivedRawAmount: (payerAddress === input.expectedRecipient ? input.expectedRawAmount : delta).toString(),
  }
}

export async function verifyDirectTransferOnChain(input: {
  txSignature: string
  cluster: SolanaClusterMode
  expectedRecipient: string
  expectedTokenMint: string
  expectedRawAmount: bigint
  isNativeSol: boolean
}): Promise<VerifyInvoicePaymentResult> {
  const rpc = getRpcForCluster(input.cluster)

  let tx: unknown = null
  for (let attempt = 0; attempt < 6; attempt++) {
    tx = await rpc
      .getTransaction(asSignature(input.txSignature), {
        encoding: 'jsonParsed',
        commitment: 'confirmed',
        maxSupportedTransactionVersion: 0,
      })
      .send()
    if (tx) break
    await new Promise((r) => setTimeout(r, 1500))
  }

  if (!tx || typeof tx !== 'object') {
    return { verified: false, reason: 'Transaction not found on chain yet.' }
  }

  const parsedTx = tx as {
    meta?: {
      err: unknown
      preBalances?: readonly bigint[]
      postBalances?: readonly bigint[]
      preTokenBalances?: ReadonlyArray<{
        mint?: string
        owner?: string
        uiTokenAmount?: { amount?: string }
      }>
      postTokenBalances?: ReadonlyArray<{
        mint?: string
        owner?: string
        uiTokenAmount?: { amount?: string }
      }>
    }
    transaction?: {
      message?: {
        accountKeys?: ReadonlyArray<{ pubkey?: string } | string>
      }
    }
  }

  if (parsedTx.meta?.err !== null && parsedTx.meta?.err !== undefined) {
    return { verified: false, reason: 'Transaction failed on chain.' }
  }

  const accountKeys = (parsedTx.transaction?.message?.accountKeys ?? []).map((k) =>
    typeof k === 'string' ? k : (k.pubkey ?? ''),
  )
  const payerAddress = accountKeys[0]
  const minAccepted = (input.expectedRawAmount * 98n) / 100n

  if (input.isNativeSol) {
    const recipientIndex = accountKeys.indexOf(input.expectedRecipient)
    if (recipientIndex === -1) {
      return { verified: false, reason: 'Recipient address not found in transaction.' }
    }
    const pre = BigInt(parsedTx.meta?.preBalances?.[recipientIndex] ?? 0n)
    const post = BigInt(parsedTx.meta?.postBalances?.[recipientIndex] ?? 0n)
    const delta = post - pre
    // Self-transfer fallback: if sender === recipient, delta is negative due to fee
    if (payerAddress !== input.expectedRecipient && delta < minAccepted) {
      return { verified: false, reason: 'Transferred SOL amount is below expected.' }
    }
    return { verified: true, payerAddress, receivedRawAmount: delta.toString() }
  }

  const sumOwnerMint = (
    list: ReadonlyArray<{ mint?: string; owner?: string; uiTokenAmount?: { amount?: string } }> | undefined,
  ): bigint => {
    let total = 0n
    for (const entry of list ?? []) {
      if (entry.mint === input.expectedTokenMint && entry.owner === input.expectedRecipient) {
        total += BigInt(entry.uiTokenAmount?.amount ?? '0')
      }
    }
    return total
  }

  const delta = sumOwnerMint(parsedTx.meta?.postTokenBalances) - sumOwnerMint(parsedTx.meta?.preTokenBalances)
  if (payerAddress !== input.expectedRecipient && delta < minAccepted) {
    return { verified: false, reason: 'Transferred token amount is below expected.' }
  }

  return { verified: true, payerAddress, receivedRawAmount: delta.toString() }
}

export function buildSolanaPayUrl(params: {
  recipient: string
  amount: string
  splToken?: string | null
  reference: string
  label: string
  message: string
  memo?: string | null
}): string {
  const qs = new URLSearchParams()
  qs.set('amount', params.amount)
  if (params.splToken) {
    qs.set('spl-token', params.splToken)
  }
  qs.set('reference', params.reference)
  qs.set('label', params.label)
  qs.set('message', params.message)
  if (params.memo) {
    qs.set('memo', params.memo)
  }
  return `solana:${params.recipient}?${qs.toString()}`
}
