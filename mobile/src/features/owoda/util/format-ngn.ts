export function formatNgn(amount: number | null | undefined, options?: { compact?: boolean; signed?: boolean }): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return '₦0'
  }

  const sign = options?.signed ? (amount > 0 ? '+' : amount < 0 ? '-' : '') : amount < 0 ? '-' : ''
  const abs = Math.abs(amount)

  if (options?.compact) {
    if (abs >= 1_000_000_000_000) return `${sign}₦${(abs / 1_000_000_000_000).toFixed(2)}T`
    if (abs >= 1_000_000_000) return `${sign}₦${(abs / 1_000_000_000).toFixed(2)}B`
    if (abs >= 1_000_000) return `${sign}₦${(abs / 1_000_000).toFixed(2)}M`
    if (abs >= 1_000) return `${sign}₦${(abs / 1_000).toFixed(1)}K`
  }

  if (abs > 0 && abs < 1) {
    return `${sign}₦${abs.toFixed(4)}`
  }

  return `${sign}₦${abs.toLocaleString('en-NG', {
    minimumFractionDigits: abs < 100 ? 2 : 0,
    maximumFractionDigits: abs < 100 ? 2 : 0,
  })}`
}

export function formatUsd(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return '$0.00'
  }
  const abs = Math.abs(amount)
  const sign = amount < 0 ? '-' : ''
  if (abs > 0 && abs < 0.01) {
    return `${sign}$${abs.toFixed(6)}`
  }
  return `${sign}$${abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function formatPct(pct: number | null | undefined): string {
  if (pct === null || pct === undefined || Number.isNaN(pct)) {
    return '0.0%'
  }
  const sign = pct > 0 ? '+' : ''
  return `${sign}${pct.toFixed(2)}%`
}

export function formatTokenQty(amount: number | string, maxDecimals = 4): string {
  const num = typeof amount === 'string' ? Number(amount) : amount
  if (Number.isNaN(num)) return '0'
  if (num === 0) return '0'
  if (Math.abs(num) < 0.0001) return num.toFixed(6)
  return num.toLocaleString('en-US', { maximumFractionDigits: maxDecimals })
}
