import {
  AccountRole,
  address,
  appendTransactionMessageInstructions,
  assertIsSignature,
  assertIsTransactionMessageWithSingleSendingSigner,
  compileTransactionMessage,
  createTransactionMessage,
  getBase58Decoder,
  getBase64Decoder,
  getCompiledTransactionMessageEncoder,
  type Instruction,
  lamports,
  pipe,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signAndSendTransactionMessageWithSigners,
  type TransactionMessageBytesBase64,
  type TransactionSendingSigner,
  type Address,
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
import type { InvoiceRecord, PlatformFeeBreakdown } from '../data-access/owoda-api'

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
      // Re-throw genuine on-chain failures; retry transient Android DNS/socket blips after wallet switch
      if (msg.includes('Transaction failed on chain') || msg.includes('blockhash expired')) {
        throw err
      }
      consecutiveNetworkErrors += 1
      // After 5 transient mobile RPC failures, hand signature straight to Owoda backend verifier
      if (consecutiveNetworkErrors >= 5) {
        return signature
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 1200))
  }

  return signature
}

export async function executeInvoicePayment({
  account,
  client,
  getTransactionSigner,
  invoice,
  platformFee,
}: {
  account: Account
  client: SolanaClient
  getTransactionSigner: (addr: Address, minContextSlot: bigint) => TransactionSendingSigner
  invoice: InvoiceRecord
  platformFee?: PlatformFeeBreakdown
}): Promise<string> {
  const { value: latestBlockhash } = await client.rpc
    .getLatestBlockhash({ commitment: 'confirmed' })
    .send()

  // Pass 0n for minContextSlot so wallets (e.g. Phantom on Devnet) do not stall when their RPC lags by 1-2 slots
  const signer = getTransactionSigner(account.address, 0n)
  const recipient = address(invoice.merchantAddress)
  const reference = address(invoice.reference)
  const totalRawAmount = BigInt(invoice.tokenAmountRaw)
  const feeRaw = platformFee ? BigInt(platformFee.feeRaw) : 0n
  const hasFeeSplit =
    Boolean(platformFee?.treasuryAddress) &&
    feeRaw > 0n &&
    feeRaw < totalRawAmount &&
    platformFee!.treasuryAddress !== invoice.merchantAddress
  const merchantRawAmount = hasFeeSplit ? totalRawAmount - feeRaw : totalRawAmount
  const isNativeSol = invoice.tokenMint === 'So11111111111111111111111111111111111111112'

  const instructions: Instruction[] = []

  if (isNativeSol) {
    const solIx = getTransferSolInstruction({
      source: signer,
      destination: recipient,
      amount: lamports(merchantRawAmount),
    })

    // Append Solana Pay unique reference key (read-only non-signer) for on-chain invoice matching
    instructions.push({
      ...solIx,
      accounts: [
        ...(solIx.accounts ?? []),
        { address: reference, role: AccountRole.READONLY },
      ],
    })

    if (hasFeeSplit && platformFee) {
      instructions.push(
        getTransferSolInstruction({
          source: signer,
          destination: address(platformFee.treasuryAddress),
          amount: lamports(feeRaw),
        }),
      )
    }
  } else {
    const mint = address(invoice.tokenMint)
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

    // Ensure merchant ATA exists idempotently
    instructions.push(
      getCreateAssociatedTokenIdempotentInstruction({
        payer: signer,
        ata: destinationAta,
        owner: recipient,
        mint,
      }),
    )

    const transferIx = getTransferCheckedInstruction({
      source: sourceAta,
      mint,
      destination: destinationAta,
      authority: signer,
      amount: merchantRawAmount,
      decimals: invoice.tokenDecimals,
    })

    instructions.push({
      ...transferIx,
      accounts: [
        ...(transferIx.accounts ?? []),
        { address: reference, role: AccountRole.READONLY },
      ],
    })

    if (hasFeeSplit && platformFee) {
      const treasury = address(platformFee.treasuryAddress)
      const [treasuryAta] = await findAssociatedTokenPda({
        mint,
        owner: treasury,
        tokenProgram: TOKEN_PROGRAM_ADDRESS,
      })
      instructions.push(
        getCreateAssociatedTokenIdempotentInstruction({
          payer: signer,
          ata: treasuryAta,
          owner: treasury,
          mint,
        }),
      )
      instructions.push(
        getTransferCheckedInstruction({
          source: sourceAta,
          mint,
          destination: treasuryAta,
          authority: signer,
          amount: feeRaw,
          decimals: invoice.tokenDecimals,
        }),
      )
    }
  }

  instructions.push(
    getAddMemoInstruction({
      memo: `owoda:${invoice.id}`,
    }),
  )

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

  if (isNativeSol && fee !== null && balance < totalRawAmount + fee) {
    throw new Error('Insufficient SOL balance to cover invoice amount plus network fee.')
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
