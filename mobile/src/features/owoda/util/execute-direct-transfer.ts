import {
  address,
  appendTransactionMessageInstructions,
  assertIsSignature,
  assertIsTransactionMessageWithSingleSendingSigner,
  compileTransactionMessage,
  createTransactionMessage,
  getBase58Decoder,
  getBase64Decoder,
  getCompiledTransactionMessageEncoder,
  type Address,
  type Instruction,
  lamports,
  pipe,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signAndSendTransactionMessageWithSigners,
  type TransactionMessageBytesBase64,
  type TransactionSendingSigner,
} from '@solana/kit'
import { getAddMemoInstruction } from '@solana-program/memo'
import { getTransferSolInstruction } from '@solana-program/system'
import {
  findAssociatedTokenPda,
  getCreateAssociatedTokenIdempotentInstruction,
  getTransferCheckedInstruction,
  TOKEN_PROGRAM_ADDRESS,
} from '@solana-program/token'
import type { Account } from '@wallet-ui/react-native-kit'
import type { SolanaClient } from '@/features/cluster/data-access/create-solana-client'
import { assertCanPayTransactionFee } from '@/features/wallet/util/assert-can-pay-transaction-fee'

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
        throw new Error(`Transaction failed on chain: ${JSON.stringify(status.err)}`)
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
      if (msg.includes('Transaction failed on chain') || msg.includes('blockhash expired')) {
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

export async function executeDirectTransfer({
  account,
  client,
  getTransactionSigner,
  recipientAddress,
  tokenMint,
  tokenDecimals,
  rawAmount,
  memo,
}: {
  account: Account
  client: SolanaClient
  getTransactionSigner: (addr: Address, minContextSlot: bigint) => TransactionSendingSigner
  recipientAddress: string
  tokenMint: string
  tokenDecimals: number
  rawAmount: bigint
  memo?: string
}): Promise<string> {
  const { value: latestBlockhash } = await client.rpc
    .getLatestBlockhash({ commitment: 'confirmed' })
    .send()

  // Pass 0n for minContextSlot so wallets (e.g. Phantom on Devnet) do not stall when their RPC lags by 1-2 slots
  const signer = getTransactionSigner(account.address, 0n)
  const recipient = address(recipientAddress)
  const isNativeSol = tokenMint === 'So11111111111111111111111111111111111111112'

  const instructions: Instruction[] = []

  if (isNativeSol) {
    instructions.push(
      getTransferSolInstruction({
        source: signer,
        destination: recipient,
        amount: lamports(rawAmount),
      }),
    )
  } else {
    const mint = address(tokenMint)
    const [sourceAta] = await findAssociatedTokenPda({
      mint,
      owner: account.address,
      tokenProgram: TOKEN_PROGRAM_ADDRESS,
    })
    const [destinationAta] = await findAssociatedTokenPda({
      mint,
      owner: recipient,
      tokenProgram: TOKEN_PROGRAM_ADDRESS,
    })

    instructions.push(
      getCreateAssociatedTokenIdempotentInstruction({
        payer: signer,
        ata: destinationAta,
        owner: recipient,
        mint,
      }),
    )

    instructions.push(
      getTransferCheckedInstruction({
        source: sourceAta,
        mint,
        destination: destinationAta,
        authority: signer,
        amount: rawAmount,
        decimals: tokenDecimals,
      }),
    )
  }

  if (memo?.trim()) {
    instructions.push(getAddMemoInstruction({ memo: `owoda:${memo.trim().slice(0, 96)}` }))
  }

  const message = pipe(
    createTransactionMessage({ version: 0 }),
    (txMsg) => setTransactionMessageFeePayerSigner(signer, txMsg),
    (txMsg) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, txMsg),
    (txMsg) => appendTransactionMessageInstructions(instructions, txMsg),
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
  if (isNativeSol && fee !== null && balance < rawAmount + fee) {
    throw new Error('Insufficient SOL balance to cover transfer amount plus network fee.')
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
