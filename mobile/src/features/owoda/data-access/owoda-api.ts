import { Platform } from 'react-native'

export function getApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim()
  if (configured) {
    return configured.replace(/\/+$/, '')
  }
  if (__DEV__) {
    return Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000'
  }
  return 'https://owoda-api.onrender.com'
}

export interface CoinGeckoAttribution {
  source: 'coingecko'
  label: string
  url: string
}

export interface TokenRate {
  symbol: string
  name: string
  coingeckoId: string
  mainnetMint: string
  devnetMint: string | null
  decimals: number
  isNative: boolean
  isSeekerEcosystem: boolean
  logoUrl: string
  priceNgn: number
  priceUsd: number
  change24hPct: number | null
  volume24hNgn: number | null
  marketCapNgn: number | null
  lastUpdatedAt: string
}

export interface MarketRatesResponse {
  usdToNgn: number
  tokens: TokenRate[]
  observedAt: string
  attribution: CoinGeckoAttribution
}

export interface DiscoverItem {
  id: string
  mint: string
  poolAddress?: string
  symbol: string
  name: string
  logoUrl: string | null
  priceNgn: number
  priceUsd: number
  change24hPct: number | null
  volume24hNgn: number | null
  liquidityNgn: number | null
  safetyVerdict?: 'SAFE' | 'CAUTION' | 'HIGH_RISK'
}

export interface DiscoverResponse {
  usdToNgn: number
  items: DiscoverItem[]
  observedAt: string
  attribution: CoinGeckoAttribution
}

export interface SafetyFlag {
  level: 'pass' | 'warn' | 'danger'
  label: string
  detail: string
}

export interface SafetyCheckResult {
  verdict: 'SAFE' | 'CAUTION' | 'HIGH_RISK'
  score: number
  summary: string
  flags: SafetyFlag[]
}

export interface TokenIntelligenceResponse {
  mint: string
  symbol: string
  name: string
  decimals: number
  logoUrl: string | null
  coingeckoId: string | null
  description: string | null
  priceNgn: number
  priceUsd: number
  usdToNgn: number
  change24hPct: number | null
  volume24hUsd: number | null
  volume24hNgn: number | null
  liquidityUsd: number | null
  liquidityNgn: number | null
  holdersCount: number | null
  holderDistribution: Record<string, string> | null
  security: {
    gtVerified: boolean
    gtScore: number | null
    mintAuthority: string
    freezeAuthority: string
    isHoneypot: string
    developerHoldingPct: number | null
    buys24h: number
    sells24h: number
    sellSharePct: number | null
  }
  safety: SafetyCheckResult
  topPoolAddress: string | null
  topPools: {
    address: string
    name: string
    reserveUsd: number
    reserveNgn: number
    volume24hUsd: number
    priceChange24hPct: number
  }[]
  observedAt: string
  attribution: CoinGeckoAttribution
}

export interface OhlcvResponse {
  mint: string
  symbol: string
  range: '1h' | '24h' | '7d'
  candles: {
    timestamp: number
    openNgn: number
    highNgn: number
    lowNgn: number
    closeNgn: number
    closeUsd: number
    volumeUsd: number
  }[]
  observedAt: string
  attribution: CoinGeckoAttribution
}

export interface WalletHolding {
  mint: string
  symbol: string
  name: string
  decimals: number
  balance: number
  priceUsd: number
  priceNgn: number
  valueUsd: number
  valueNgn: number
  logoUrl: string | null
  tokenType: string
}

export interface WalletPortfolioResponse {
  walletAddress: string
  cluster: 'devnet' | 'mainnet'
  isDemoPreview: boolean
  usdToNgn: number
  totalValueUsd: number
  totalValueNgn: number
  holdings: WalletHolding[]
  pnl: {
    realizedPnlUsd: number
    realizedPnlNgn: number
    unrealizedPnlUsd: number
    unrealizedPnlNgn: number
    totalPnlNgn: number
    totalTokensTraded: number
    topTokens: {
      mint: string
      symbol: string
      name: string
      realizedPnlNgn: number
      unrealizedPnlNgn: number
    }[]
  }
  recentPayments?: InvoicePaymentRecord[]
  observedAt: string
  attribution: CoinGeckoAttribution
}

export interface WalletProfile {
  address: string
  mode: 'BUYER' | 'MERCHANT'
  skrDomain: string | null
  sgtVerified: boolean
  sgtMints: string[]
  businessName: string | null
  businessCategory: string | null
  pushToken: string | null
}

export interface InvoiceRecord {
  id: string
  reference: string
  merchantAddress: string
  merchantName: string
  amountNgn: number
  tokenMint: string
  tokenSymbol: string
  tokenDecimals: number
  tokenAmount: string
  tokenAmountRaw: string
  quotePriceNgn: number
  quotePriceUsd: number
  usdToNgnRate: number
  cluster: 'devnet' | 'mainnet'
  memo: string | null
  status: 'PENDING' | 'PAID' | 'EXPIRED' | 'CANCELLED'
  expiresAt: string
  createdAt: string
  paidAt: string | null
  payment?: InvoicePaymentRecord | null
}

export interface InvoicePaymentRecord {
  id: string
  invoiceId: string
  signature: string
  payerAddress: string
  recipientAddress: string
  tokenMint: string
  tokenSymbol: string
  tokenAmount: string
  amountNgnAtQuote: number
  amountNgnAtReceipt: number
  cluster: string
  verifiedAt: string
  invoice?: InvoiceRecord
}

export interface CreateInvoiceResponse {
  invoice: InvoiceRecord
  solanaPayUrl: string
  qrPayload: string
  attribution: CoinGeckoAttribution
}

export interface PlatformFeeBreakdown {
  bps: number
  capNgn: number
  feeNgn: number
  merchantNetNgn: number
  feeRaw: string
  merchantNetRaw: string
  feeTokenAmount: string
  treasuryAddress: string
  waivedReason: string | null
}

export interface InvoiceDetailResponse {
  invoice: InvoiceRecord
  isNativeSol: boolean
  platformFee?: PlatformFeeBreakdown
  merchantProfile: {
    sgtVerified: boolean
    skrDomain: string | null
    businessCategory: string | null
  } | null
  liveNgnEquivalent: number
  quoteDriftPct: number
  tokenSafety: SafetyCheckResult | null
  tokenMarket: {
    priceNgn: number
    priceUsd: number
    change24hPct: number | null
    liquidityNgn: number | null
    gtVerified: boolean
    gtScore: number | null
  } | null
  attribution: CoinGeckoAttribution
}

export interface MerchantDailySalesPoint {
  date: string
  label: string
  revenueNgn: number
  paidCount: number
}

export interface MerchantInsightsResponse {
  merchantAddress: string
  summary: {
    revenueTodayNgn: number
    revenue7dNgn: number
    totalRevenueAtReceiptNgn: number
    estimatedFeesNgn?: number
    netRevenueAtReceiptNgn?: number
    currentValueOfReceivedCryptoNgn: number
    holdingValueDeltaNgn: number
    paidCount: number
    pendingCount: number
    totalInvoices: number
    averageOrderNgn: number
    conversionRatePct?: number
  }
  feeSchedule?: {
    bps: number
    capNgn: number
    sgtWaived: boolean
  }
  daily7d?: MerchantDailySalesPoint[]
  assetBreakdown: {
    symbol: string
    count: number
    totalNgn: number
    totalQty: number
  }[]
  recentInvoices: InvoiceRecord[]
  observedAt: string
  attribution: CoinGeckoAttribution
}

export interface PriceAlertRecord {
  id: string
  walletAddress: string
  tokenMint: string
  coingeckoId: string | null
  tokenSymbol: string
  conditionType: 'PRICE_NGN_ABOVE' | 'PRICE_NGN_BELOW' | 'CHANGE_24H_PCT' | 'LIQUIDITY_DROP_PCT'
  threshold: number
  cooldownMinutes: number
  isActive: boolean
  lastTriggeredAt: string | null
  lastObservedValue: number | null
  createdAt: string
}

export interface NotificationRecord {
  id: string
  walletAddress: string
  alertId: string | null
  type: 'PRICE_WATCH' | 'PAYMENT_RECEIVED' | 'PAYMENT_SENT'
  title: string
  body: string
  payload: Record<string, unknown> | null
  createdAt: string
}

export interface SiwsNoncePayload {
  chainId: 'solana:mainnet'
  domain: string
  expirationTime: string
  issuedAt: string
  nonce: string
  statement: string
  uri: string
  version: '1'
}

export interface RwaMarketItem {
  id: string
  symbol: string
  name: string
  assetType: 'stock' | 'commodity' | 'etf'
  logoUrl: string | null
  priceUsd: number
  priceNgn: number
  marketCapNgn: number | null
  volume24hNgn: number | null
  change24hPct: number | null
  change7dPct: number | null
  sparklineNgn: number[]
  lastUpdated: string | null
}

export interface RwaMarketsResponse {
  usdToNgn: number
  assetType: 'all' | 'stock' | 'commodity' | 'etf'
  items: RwaMarketItem[]
  observedAt: string
  attribution: CoinGeckoAttribution
}

export interface RwaDetailResponse {
  id: string
  symbol: string
  name: string
  assetType: string
  logoUrl: string | null
  description: string | null
  usdToNgn: number
  priceUsd: number
  priceNgn: number
  marketCapNgn: number | null
  volume24hNgn: number | null
  change24hPct: number | null
  tokens: {
    id: string
    symbol: string
    name: string
    issuer: string | null
    platforms: Record<string, string>
  }[]
  tickers: {
    pair: string
    venue: string
    priceUsd: number
    priceNgn: number
    volume24hNgn: number
    trustScore: string | null
  }[]
  observedAt: string
  attribution: CoinGeckoAttribution
}

export interface TokenTopHoldersResponse {
  mint: string
  usdToNgn: number
  holders: {
    rank: number
    address: string
    label: string | null
    amount: number
    percentage: number
    valueUsd: number
    valueNgn: number
  }[]
  observedAt: string
  attribution: CoinGeckoAttribution
}

export interface TokenRecentTradesResponse {
  mint: string
  poolAddress: string | null
  buyCount: number
  sellCount: number
  buyVolumeNgn: number
  sellVolumeNgn: number
  buySharePct: number
  trades: {
    id: string
    kind: 'buy' | 'sell'
    volumeUsd: number
    volumeNgn: number
    timestamp: string
    txHash: string
    wallet: string
    isAnomalous: boolean
  }[]
  observedAt: string
  attribution: CoinGeckoAttribution
}

export interface DirectTransferRecord {
  id: string
  signature: string
  senderAddress: string
  recipientAddress: string
  recipientSkr: string | null
  tokenMint: string
  tokenSymbol: string
  tokenAmount: string
  amountNgn: number
  cluster: string
  memo: string | null
  verifiedAt: string
}

export interface WalletActivityEntry {
  id: string
  kind: 'INVOICE_SENT' | 'INVOICE_RECEIVED' | 'TRANSFER_SENT' | 'TRANSFER_RECEIVED' | 'ONCHAIN_TRANSFER'
  title: string
  subtitle: string
  tokenAmount: string
  tokenSymbol: string
  amountNgn: number
  direction: 'in' | 'out'
  signature: string
  cluster: string
  timestamp: string
}

export interface WalletActivityResponse {
  walletAddress: string
  isDemoPreview: boolean
  entries: WalletActivityEntry[]
  observedAt: string
  attribution: CoinGeckoAttribution
}

export interface FxShieldAssetSeries {
  coingeckoId: string
  symbol: string
  name: string
  tagline: string
  startPriceNgn: number
  endPriceNgn: number
  changePct: number
  endValueNgn: number
  deltaNgn: number
  sparklineNgn: number[]
}

export interface FxShieldResponse {
  days: 30 | 90 | 365
  baseNgn: number
  assets: FxShieldAssetSeries[]
  disclaimer: string
  observedAt: string
  attribution: CoinGeckoAttribution
}

export interface SavingsDepositRecord {
  id: string
  signature: string
  tokenAmount: string
  amountNgnAtDeposit: number
  verifiedAt: string
}

export interface SavingsPotRecord {
  id: string
  walletAddress: string
  name: string
  targetNgn: number
  tokenMint: string
  tokenSymbol: string
  destinationAddress: string
  cluster: 'devnet' | 'mainnet'
  targetDate: string | null
  reminderDay: number | null
  decimals: number
  isNative: boolean
  logoUrl: string | null
  livePriceNgn: number
  totalTokenAmount: number
  totalDepositedNgn: number
  currentValueNgn: number
  fxGainLossNgn: number
  fxGainLossPct: number
  progressPct: number
  remainingNgn: number
  depositCount: number
  deposits: SavingsDepositRecord[]
  createdAt: string
  updatedAt: string
}

export interface SavingsListResponse {
  walletAddress: string
  cluster: 'devnet' | 'mainnet' | 'all'
  summary: {
    potCount: number
    totalDepositedNgn: number
    totalCurrentValueNgn: number
    totalFxGainLossNgn: number
    totalFxGainLossPct: number
  }
  pots: SavingsPotRecord[]
  observedAt: string
  attribution: CoinGeckoAttribution
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${getApiBaseUrl()}${path}`
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })

  if (res.status === 204) {
    return undefined as T
  }

  const data = (await res.json().catch(() => ({}))) as { error?: string } & T
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`)
  }
  return data
}

export const owodaApi = {
  getCoreRates: () => apiRequest<MarketRatesResponse>('/api/market/rates'),

  discoverMarket: (params: { q?: string; filter?: 'trending' | 'megafilter' | 'gainers' }) => {
    const qs = new URLSearchParams()
    if (params.q) qs.set('q', params.q)
    if (params.filter) qs.set('filter', params.filter)
    return apiRequest<DiscoverResponse>(`/api/market/discover?${qs.toString()}`)
  },

  getTokenIntel: (mint: string) =>
    apiRequest<TokenIntelligenceResponse>(`/api/market/token/${encodeURIComponent(mint)}`),

  getTokenOhlcv: (mint: string, range: '1h' | '24h' | '7d' = '24h') =>
    apiRequest<OhlcvResponse>(`/api/market/token/${encodeURIComponent(mint)}/ohlcv?range=${range}`),

  getWalletPortfolio: (address: string, cluster: 'devnet' | 'mainnet', previewDemo: boolean) =>
    apiRequest<WalletPortfolioResponse>(
      `/api/wallet/${encodeURIComponent(address)}/portfolio?cluster=${cluster}&previewDemo=${previewDemo ? 'true' : 'false'}`,
    ),

  getWalletProfile: (address: string) =>
    apiRequest<{ profile: WalletProfile }>(`/api/wallet/${encodeURIComponent(address)}/profile`),

  updateWalletProfile: (
    address: string,
    body: Partial<Pick<WalletProfile, 'mode' | 'businessName' | 'businessCategory' | 'pushToken'>>,
  ) =>
    apiRequest<{ profile: WalletProfile }>(`/api/wallet/${encodeURIComponent(address)}/profile`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  createInvoice: (body: {
    merchantAddress: string
    merchantName?: string
    amountNgn: number
    tokenSymbolOrMint: string
    cluster: 'devnet' | 'mainnet'
    memo?: string
  }) =>
    apiRequest<CreateInvoiceResponse>('/api/invoices', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getInvoice: (id: string) => apiRequest<InvoiceDetailResponse>(`/api/invoices/${encodeURIComponent(id)}`),

  verifyInvoice: (id: string, body: { signature: string; payerAddress?: string }) =>
    apiRequest<{ verified: boolean; invoice: InvoiceRecord; payment: InvoicePaymentRecord }>(
      `/api/invoices/${encodeURIComponent(id)}/verify`,
      {
        method: 'POST',
        body: JSON.stringify(body),
      },
    ),

  getMerchantInsights: (address: string) =>
    apiRequest<MerchantInsightsResponse>(`/api/merchant/${encodeURIComponent(address)}/insights`),

  clearPendingInvoices: (address: string) =>
    apiRequest<{ clearedCount: number }>(
      `/api/merchant/${encodeURIComponent(address)}/invoices/clear-pending`,
      { method: 'POST', body: JSON.stringify({}) },
    ),

  getAlerts: (walletAddress: string) =>
    apiRequest<{ alerts: PriceAlertRecord[]; attribution: CoinGeckoAttribution }>(
      `/api/alerts/${encodeURIComponent(walletAddress)}`,
    ),

  createAlert: (body: {
    walletAddress: string
    tokenMintOrSymbol: string
    conditionType: PriceAlertRecord['conditionType']
    threshold: number
    cooldownMinutes?: number
  }) =>
    apiRequest<{ alert: PriceAlertRecord; currentPriceNgn: number }>('/api/alerts', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  toggleAlert: (id: string, isActive: boolean) =>
    apiRequest<{ alert: PriceAlertRecord }>(`/api/alerts/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    }),

  deleteAlert: (id: string) =>
    apiRequest<void>(`/api/alerts/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  evaluateAlertsNow: () =>
    apiRequest<{ checked: number; triggered: number; evaluatedAt: string }>('/api/alerts/evaluate', {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  getNotifications: (walletAddress: string) =>
    apiRequest<{ notifications: NotificationRecord[] }>(
      `/api/notifications/${encodeURIComponent(walletAddress)}`,
    ),

  requestSiwsNonce: () =>
    apiRequest<SiwsNoncePayload>('/api/seeker/siws/nonce', {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  verifySiwsSgt: (body: {
    address: string
    nonce: string
    signature: number[]
    signedMessage: number[]
  }) =>
    apiRequest<{
      verifiedWallet: boolean
      sgtVerified: boolean
      sgtMints: string[]
      badge: string
      profile: WalletProfile
    }>('/api/seeker/siws/verify', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  resolveSkrDomain: (domain: string) =>
    apiRequest<{ domain: string; address: string; expiresAt: string | null }>(
      '/api/seeker/resolve-domain',
      {
        method: 'POST',
        body: JSON.stringify({ domain }),
      },
    ),

  resolveSkrAddress: (address: string) =>
    apiRequest<{ domain: string | null; isPrimary: boolean }>('/api/seeker/resolve-address', {
      method: 'POST',
      body: JSON.stringify({ address }),
    }),

  getRwaMarkets: (type: 'all' | 'stock' | 'commodity' | 'etf' = 'all') =>
    apiRequest<RwaMarketsResponse>(`/api/market/rwas?type=${type}`),

  getRwaDetail: (id: string) =>
    apiRequest<RwaDetailResponse>(`/api/market/rwas/${encodeURIComponent(id)}`),

  getTokenTopHolders: (mint: string) =>
    apiRequest<TokenTopHoldersResponse>(`/api/market/token/${encodeURIComponent(mint)}/holders`),

  getTokenRecentTrades: (mint: string) =>
    apiRequest<TokenRecentTradesResponse>(`/api/market/token/${encodeURIComponent(mint)}/trades`),

  recordDirectTransfer: (body: {
    signature: string
    senderAddress: string
    recipientAddress: string
    recipientSkr?: string | null
    tokenMint: string
    tokenSymbol: string
    tokenAmount: string
    tokenAmountRaw: string
    cluster: 'devnet' | 'mainnet'
    memo?: string | null
  }) =>
    apiRequest<{ verified: boolean; transfer: DirectTransferRecord }>('/api/transfers/record', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getWalletActivity: (address: string, previewDemo = false) =>
    apiRequest<WalletActivityResponse>(
      `/api/wallet/${encodeURIComponent(address)}/activity?previewDemo=${previewDemo ? 'true' : 'false'}`,
    ),

  getFxShield: (days: 30 | 90 | 365 = 90, baseNgn = 500_000) =>
    apiRequest<FxShieldResponse>(`/api/market/fx-shield?days=${days}&baseNgn=${baseNgn}`),

  getSavingsPots: (walletAddress: string, cluster?: 'devnet' | 'mainnet') => {
    const qs = cluster ? `?cluster=${cluster}` : ''
    return apiRequest<SavingsListResponse>(
      `/api/savings/${encodeURIComponent(walletAddress)}${qs}`,
    )
  },

  createSavingsPot: (body: {
    walletAddress: string
    name: string
    targetNgn: number
    tokenSymbol: string
    destinationAddress?: string
    cluster: 'devnet' | 'mainnet'
    targetDate?: string | null
    reminderDay?: number | null
  }) =>
    apiRequest<{ pot: SavingsPotRecord; attribution: CoinGeckoAttribution }>('/api/savings', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  recordSavingsDeposit: (
    potId: string,
    body: { walletAddress: string; signature: string; tokenAmount: string },
  ) =>
    apiRequest<{
      deposit: SavingsDepositRecord
      pot: SavingsPotRecord
      attribution: CoinGeckoAttribution
    }>(`/api/savings/${encodeURIComponent(potId)}/deposit`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  deleteSavingsPot: (potId: string, walletAddress: string) =>
    apiRequest<{ deleted: boolean; potId: string }>(
      `/api/savings/${encodeURIComponent(potId)}?walletAddress=${encodeURIComponent(walletAddress)}`,
      { method: 'DELETE' },
    ),
}
