import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { readOfflineSnapshot, writeOfflineSnapshot } from './offline-cache'
import {
  owodaApi,
  type FxShieldResponse,
  type MarketRatesResponse,
  type MerchantInsightsResponse,
  type PriceAlertRecord,
  type WalletPortfolioResponse,
  type WalletProfile,
} from './owoda-api'

export function clusterIdToMode(clusterId?: string): 'devnet' | 'mainnet' {
  return clusterId?.includes('mainnet') ? 'mainnet' : 'devnet'
}

export function useCoreMarketRates() {
  const cached = readOfflineSnapshot<MarketRatesResponse>('rates')
  return useQuery({
    queryKey: ['owoda', 'rates'],
    queryFn: async () => {
      const data = await owodaApi.getCoreRates()
      writeOfflineSnapshot('rates', data)
      return data
    },
    initialData: cached?.data,
    initialDataUpdatedAt: cached?.cachedAt,
    staleTime: 20_000,
    refetchInterval: 45_000,
  })
}

export function useDiscoverMarket(query: string, filter: 'trending' | 'megafilter' | 'gainers') {
  return useQuery({
    queryKey: ['owoda', 'discover', filter, query.trim()],
    queryFn: () => owodaApi.discoverMarket({ q: query.trim() || undefined, filter }),
    staleTime: 30_000,
  })
}

export function useTokenIntelligence(mint?: string) {
  return useQuery({
    queryKey: ['owoda', 'token-intel', mint],
    queryFn: () => owodaApi.getTokenIntel(mint!),
    enabled: Boolean(mint),
    staleTime: 30_000,
  })
}

export function useTokenOhlcv(mint?: string, range: '1h' | '24h' | '7d' = '24h') {
  return useQuery({
    queryKey: ['owoda', 'token-ohlcv', mint, range],
    queryFn: () => owodaApi.getTokenOhlcv(mint!, range),
    enabled: Boolean(mint),
    staleTime: 60_000,
  })
}

export function useWalletPortfolio(address?: string, cluster: 'devnet' | 'mainnet' = 'devnet', previewDemo = false) {
  const effectiveAddress = address || (previewDemo ? 'demo' : '')
  const cacheKey = effectiveAddress ? `portfolio:${cluster}:${effectiveAddress}:${previewDemo ? 'demo' : 'live'}` : ''
  const cached = cacheKey ? readOfflineSnapshot<WalletPortfolioResponse>(cacheKey) : null
  return useQuery({
    queryKey: ['owoda', 'portfolio', cluster, effectiveAddress, previewDemo],
    queryFn: async () => {
      const data = await owodaApi.getWalletPortfolio(effectiveAddress, cluster, previewDemo)
      if (cacheKey) writeOfflineSnapshot(cacheKey, data)
      return data
    },
    enabled: Boolean(effectiveAddress),
    initialData: cached?.data,
    initialDataUpdatedAt: cached?.cachedAt,
    staleTime: 15_000,
    refetchInterval: 45_000,
  })
}

export function useWalletProfile(address?: string) {
  return useQuery({
    queryKey: ['owoda', 'profile', address],
    queryFn: () => owodaApi.getWalletProfile(address!),
    enabled: Boolean(address),
    staleTime: 60_000,
  })
}

export function useUpdateWalletProfile(address?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: Partial<Pick<WalletProfile, 'mode' | 'businessName' | 'businessCategory' | 'pushToken'>>) =>
      owodaApi.updateWalletProfile(address!, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['owoda', 'profile', address] })
    },
  })
}

export function useCreateInvoice() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: owodaApi.createInvoice,
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['owoda', 'merchant-insights', vars.merchantAddress] })
    },
  })
}

export function useInvoiceDetail(id?: string, pollWhilePending = false) {
  return useQuery({
    queryKey: ['owoda', 'invoice', id],
    queryFn: () => owodaApi.getInvoice(id!),
    enabled: Boolean(id),
    refetchInterval: (query) => {
      if (!pollWhilePending) return false
      const status = query.state.data?.invoice.status
      return status === 'PENDING' ? 4000 : false
    },
  })
}

export function useVerifyInvoice() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, signature, payerAddress }: { id: string; signature: string; payerAddress?: string }) =>
      owodaApi.verifyInvoice(id, { signature, payerAddress }),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['owoda', 'invoice', vars.id] })
      qc.invalidateQueries({ queryKey: ['owoda', 'portfolio'] })
      qc.invalidateQueries({ queryKey: ['owoda', 'merchant-insights'] })
    },
  })
}

export function useMerchantInsights(address?: string) {
  const cacheKey = address ? `merchant-insights:${address}` : ''
  const cached = cacheKey ? readOfflineSnapshot<MerchantInsightsResponse>(cacheKey) : null
  return useQuery({
    queryKey: ['owoda', 'merchant-insights', address],
    queryFn: async () => {
      const data = await owodaApi.getMerchantInsights(address!)
      if (cacheKey) writeOfflineSnapshot(cacheKey, data)
      return data
    },
    enabled: Boolean(address),
    initialData: cached?.data,
    initialDataUpdatedAt: cached?.cachedAt,
    staleTime: 15_000,
    refetchInterval: 30_000,
  })
}

export function useClearPendingInvoices(address?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => owodaApi.clearPendingInvoices(address!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['owoda', 'merchant-insights', address] })
    },
  })
}

export function usePriceAlerts(walletAddress?: string) {
  return useQuery({
    queryKey: ['owoda', 'alerts', walletAddress],
    queryFn: () => owodaApi.getAlerts(walletAddress!),
    enabled: Boolean(walletAddress),
    staleTime: 15_000,
  })
}

export function useCreatePriceAlert() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: {
      walletAddress: string
      tokenMintOrSymbol: string
      conditionType: PriceAlertRecord['conditionType']
      threshold: number
      cooldownMinutes?: number
    }) => owodaApi.createAlert(body),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['owoda', 'alerts', vars.walletAddress] })
    },
  })
}

export function useTogglePriceAlert(walletAddress?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => owodaApi.toggleAlert(id, isActive),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['owoda', 'alerts', walletAddress] })
    },
  })
}

export function useDeletePriceAlert(walletAddress?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => owodaApi.deleteAlert(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['owoda', 'alerts', walletAddress] })
    },
  })
}

export function useEvaluateAlerts(walletAddress?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => owodaApi.evaluateAlertsNow(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['owoda', 'alerts', walletAddress] })
      qc.invalidateQueries({ queryKey: ['owoda', 'notifications', walletAddress] })
    },
  })
}

export function useNotifications(walletAddress?: string) {
  return useQuery({
    queryKey: ['owoda', 'notifications', walletAddress],
    queryFn: () => owodaApi.getNotifications(walletAddress!),
    enabled: Boolean(walletAddress),
    staleTime: 15_000,
    refetchInterval: 30_000,
  })
}

export function useResolveSkrAddressBackend(address?: string) {
  return useQuery({
    queryKey: ['owoda', 'skr-reverse', address],
    queryFn: async () => {
      try {
        return await owodaApi.resolveSkrAddress(address!)
      } catch {
        return { domain: null, isPrimary: false }
      }
    },
    enabled: Boolean(address),
    staleTime: 30 * 60_000,
    retry: false,
  })
}

export function useRwaMarkets(type: 'all' | 'stock' | 'commodity' | 'etf' = 'all') {
  return useQuery({
    queryKey: ['owoda', 'rwas', type],
    queryFn: () => owodaApi.getRwaMarkets(type),
    staleTime: 60_000,
  })
}

export function useRwaDetail(id?: string) {
  return useQuery({
    queryKey: ['owoda', 'rwa-detail', id],
    queryFn: () => owodaApi.getRwaDetail(id!),
    enabled: Boolean(id),
    staleTime: 60_000,
  })
}

export function useTokenTopHolders(mint?: string) {
  return useQuery({
    queryKey: ['owoda', 'token-holders', mint],
    queryFn: () => owodaApi.getTokenTopHolders(mint!),
    enabled: Boolean(mint),
    staleTime: 60_000,
  })
}

export function useTokenRecentTrades(mint?: string) {
  return useQuery({
    queryKey: ['owoda', 'token-trades', mint],
    queryFn: () => owodaApi.getTokenRecentTrades(mint!),
    enabled: Boolean(mint),
    staleTime: 20_000,
    refetchInterval: 30_000,
  })
}

export function useRecordDirectTransfer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: owodaApi.recordDirectTransfer,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['owoda', 'activity'] })
      qc.invalidateQueries({ queryKey: ['owoda', 'portfolio'] })
    },
  })
}

export function useWalletActivity(address?: string, previewDemo = false) {
  const effectiveAddress = address || (previewDemo ? 'demo' : '')
  return useQuery({
    queryKey: ['owoda', 'activity', effectiveAddress, previewDemo],
    queryFn: () => owodaApi.getWalletActivity(effectiveAddress, previewDemo),
    enabled: Boolean(effectiveAddress),
    staleTime: 15_000,
    refetchInterval: 45_000,
  })
}

export function useFxShield(days: 30 | 90 | 365 = 90, baseNgn = 500_000) {
  const cacheKey = `fx-shield:${days}:${baseNgn}`
  const cached = readOfflineSnapshot<FxShieldResponse>(cacheKey)
  return useQuery({
    queryKey: ['owoda', 'fx-shield', days, baseNgn],
    queryFn: async () => {
      const data = await owodaApi.getFxShield(days, baseNgn)
      writeOfflineSnapshot(cacheKey, data)
      return data
    },
    initialData: cached?.data,
    initialDataUpdatedAt: cached?.cachedAt,
    staleTime: 5 * 60_000,
  })
}

export function useSavingsPots(walletAddress?: string, cluster?: 'devnet' | 'mainnet') {
  return useQuery({
    queryKey: ['owoda', 'savings', walletAddress, cluster ?? 'all'],
    queryFn: () => owodaApi.getSavingsPots(walletAddress!, cluster),
    enabled: Boolean(walletAddress),
    staleTime: 15_000,
    refetchInterval: 45_000,
  })
}

export function useCreateSavingsPot() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: owodaApi.createSavingsPot,
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['owoda', 'savings', vars.walletAddress] })
    },
  })
}

export function useRecordSavingsDeposit() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      potId,
      walletAddress,
      signature,
      tokenAmount,
    }: {
      potId: string
      walletAddress: string
      signature: string
      tokenAmount: string
    }) => owodaApi.recordSavingsDeposit(potId, { walletAddress, signature, tokenAmount }),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['owoda', 'savings', vars.walletAddress] })
      qc.invalidateQueries({ queryKey: ['owoda', 'portfolio'] })
    },
  })
}

export function useDeleteSavingsPot(walletAddress?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (potId: string) => owodaApi.deleteSavingsPot(potId, walletAddress!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['owoda', 'savings', walletAddress] })
    },
  })
}
