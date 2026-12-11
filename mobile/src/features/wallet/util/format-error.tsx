export function formatError(error: unknown): string {
  let raw = 'Unknown error occurred'
  if (error instanceof Error) {
    raw = error.message
  } else if (error && typeof error === 'object' && 'message' in error) {
    raw = String(error.message)
  } else if (typeof error === 'string' && error.trim().length > 0) {
    raw = error
  }

  const lower = raw.toLowerCase()

  if (lower.includes('cancel') || lower.includes('declined') || lower.includes('rejected')) {
    return 'Transaction was cancelled in your wallet.'
  }

  if (
    lower.includes('authorization') ||
    lower.includes('not authorized') ||
    lower.includes('session') ||
    lower.includes('no installed wallet')
  ) {
    return 'Wallet session expired or could not connect. Reconnect your wallet and try again.'
  }

  if (lower.includes('blockhash') || lower.includes('send transaction') || lower.includes('simulation failed')) {
    return 'Wallet could not send on Solana Devnet. If using Phantom, turn on Settings → Developer Settings → Testnet Mode (Devnet) and ensure you have test SOL.'
  }

  return raw
}
