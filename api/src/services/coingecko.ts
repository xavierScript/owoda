import { COINGECKO_ATTRIBUTION, SUPPORTED_TOKENS, env, findTokenByMintOrSymbol } from '../config.js'
import { cache } from '../lib/cache.js'

const PRO_BASE = 'https://pro-api.coingecko.com/api/v3'
const DEMO_BASE = 'https://api.coingecko.com/api/v3'

function getBaseUrl(): string {
  return env.coingeckoApiTier === 'demo' ? DEMO_BASE : PRO_BASE
}

function getHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  }
  if (env.coingeckoApiKey) {
    if (env.coingeckoApiTier === 'demo') {
      headers['x-cg-demo-api-key'] = env.coingeckoApiKey
    } else {
      headers['x-cg-pro-api-key'] = env.coingeckoApiKey
    }
  }
  return headers
}

async function cgFetch<T>(path: string, query?: Record<string, string | number | boolean | undefined>): Promise<T> {
  const url = new URL(`${getBaseUrl()}${path}`)
  if (query) {
    for (const [key, val] of Object.entries(query)) {
      if (val !== undefined && val !== '') {
        url.searchParams.set(key, String(val))
      }
    }
  }

  const res = await fetch(url.toString(), {
    headers: getHeaders(),
    signal: AbortSignal.timeout(15000),
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`CoinGecko API ${res.status} on ${path}: ${text.slice(0, 240)}`)
  }

  return (await res.json()) as T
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

export async function getCoreMarketRates(): Promise<{
  usdToNgn: number
  tokens: TokenRate[]
  observedAt: string
  attribution: typeof COINGECKO_ATTRIBUTION
}> {
  return cache.getOrSet('cg:core-rates', 20_000, async () => {
    const ids = SUPPORTED_TOKENS.map((t) => t.coingeckoId).join(',')
    const raw = await cgFetch<Record<string, Record<string, number>>>('/simple/price', {
      ids,
      vs_currencies: 'ngn,usd',
      include_24hr_change: true,
      include_24hr_vol: true,
      include_market_cap: true,
      include_last_updated_at: true,
    })

    const usdc = raw['usd-coin']
    const usdt = raw['tether']
    const usdToNgn =
      usdc?.ngn && usdc?.usd
        ? usdc.ngn / usdc.usd
        : usdt?.ngn && usdt?.usd
          ? usdt.ngn / usdt.usd
          : 1500

    const observedAt = new Date().toISOString()

    const tokens: TokenRate[] = SUPPORTED_TOKENS.map((token) => {
      const entry = raw[token.coingeckoId] ?? {}
      const priceUsd = Number(entry.usd ?? 0)
      const priceNgn = Number(entry.ngn ?? priceUsd * usdToNgn)
      return {
        symbol: token.symbol,
        name: token.name,
        coingeckoId: token.coingeckoId,
        mainnetMint: token.mainnetMint,
        devnetMint: token.devnetMint,
        decimals: token.decimals,
        isNative: Boolean(token.isNative),
        isSeekerEcosystem: Boolean(token.isSeekerEcosystem),
        logoUrl: token.logoUrl,
        priceNgn,
        priceUsd,
        change24hPct: typeof entry.ngn_24h_change === 'number' ? entry.ngn_24h_change : null,
        volume24hNgn: typeof entry.ngn_24h_vol === 'number' ? entry.ngn_24h_vol : null,
        marketCapNgn: typeof entry.ngn_market_cap === 'number' ? entry.ngn_market_cap : null,
        lastUpdatedAt: entry.last_updated_at
          ? new Date(entry.last_updated_at * 1000).toISOString()
          : observedAt,
      }
    })

    return {
      usdToNgn,
      tokens,
      observedAt,
      attribution: COINGECKO_ATTRIBUTION,
    }
  })
}

export async function getUsdToNgnRate(): Promise<number> {
  const rates = await getCoreMarketRates()
  return rates.usdToNgn
}

export async function getTokenQuoteNgn(mintOrSymbol: string): Promise<{
  mint: string
  symbol: string
  name: string
  decimals: number
  priceNgn: number
  priceUsd: number
  usdToNgn: number
  change24hPct: number | null
  reserveUsd: number | null
  volume24hUsd: number | null
  observedAt: string
}> {
  const known = findTokenByMintOrSymbol(mintOrSymbol)
  const rates = await getCoreMarketRates()

  if (known) {
    const matched = rates.tokens.find((t) => t.symbol === known.symbol)
    if (matched && matched.priceNgn > 0) {
      return {
        mint: known.mainnetMint,
        symbol: matched.symbol,
        name: matched.name,
        decimals: matched.decimals,
        priceNgn: matched.priceNgn,
        priceUsd: matched.priceUsd,
        usdToNgn: rates.usdToNgn,
        change24hPct: matched.change24hPct,
        reserveUsd: null,
        volume24hUsd: matched.volume24hNgn ? matched.volume24hNgn / rates.usdToNgn : null,
        observedAt: rates.observedAt,
      }
    }
  }

  // Fallback to CoinGecko onchain token_price for any of the 51M+ Solana SPL tokens
  const mint = known?.mainnetMint ?? mintOrSymbol.trim()
  const onchain = await cache.getOrSet(`cg:onchain-price:${mint}`, 20_000, () =>
    cgFetch<{
      data?: {
        attributes?: {
          token_prices?: Record<string, string | null>
          h24_price_change_percentage?: Record<string, string | null>
          h24_volume_usd?: Record<string, string | null>
          total_reserve_in_usd?: Record<string, string | null>
        }
      }
    }>(`/onchain/simple/networks/solana/token_price/${encodeURIComponent(mint)}`, {
      include_24hr_price_change: true,
      include_24hr_vol: true,
      include_total_reserve_in_usd: true,
    }),
  )

  const attrs = onchain.data?.attributes
  const priceUsd = Number(attrs?.token_prices?.[mint] ?? 0)
  const change24hPct = attrs?.h24_price_change_percentage?.[mint]
    ? Number(attrs.h24_price_change_percentage[mint])
    : null
  const reserveUsd = attrs?.total_reserve_in_usd?.[mint]
    ? Number(attrs.total_reserve_in_usd[mint])
    : null
  const volume24hUsd = attrs?.h24_volume_usd?.[mint] ? Number(attrs.h24_volume_usd[mint]) : null

  return {
    mint,
    symbol: known?.symbol ?? 'SPL',
    name: known?.name ?? 'Solana Token',
    decimals: known?.decimals ?? 6,
    priceUsd,
    priceNgn: priceUsd * rates.usdToNgn,
    usdToNgn: rates.usdToNgn,
    change24hPct,
    reserveUsd,
    volume24hUsd,
    observedAt: new Date().toISOString(),
  }
}

export interface SafetyCheckResult {
  verdict: 'SAFE' | 'CAUTION' | 'HIGH_RISK'
  score: number
  summary: string
  flags: Array<{
    level: 'pass' | 'warn' | 'danger'
    label: string
    detail: string
  }>
}

function evaluateTokenSafety(params: {
  gtVerified: boolean
  gtScore: number | null
  mintAuthority: string | null
  freezeAuthority: string | null
  isHoneypot: string | null
  isNsfw: boolean
  top10Pct: number | null
  reserveUsd: number | null
  sellSharePct: number | null
  isNativeSol: boolean
}): SafetyCheckResult {
  if (params.isNativeSol) {
    return {
      verdict: 'SAFE',
      score: 99,
      summary: 'Native Solana asset with deep global liquidity.',
      flags: [
        { level: 'pass', label: 'Native L1 Asset', detail: 'SOL is the native token of Solana.' },
        { level: 'pass', label: 'Deep Liquidity', detail: 'High volume across global exchanges & DEXes.' },
      ],
    }
  }

  let score = 50
  const flags: SafetyCheckResult['flags'] = []

  if (params.gtVerified) {
    score += 20
    flags.push({ level: 'pass', label: 'CoinGecko / GT Verified', detail: 'Verified token metadata and market listing.' })
  } else {
    score -= 10
    flags.push({ level: 'warn', label: 'Unverified Token', detail: 'Token is not GT Verified—confirm contract address carefully.' })
  }

  if (typeof params.gtScore === 'number') {
    if (params.gtScore >= 70) {
      score += 15
      flags.push({ level: 'pass', label: `Strong GT Score (${Math.round(params.gtScore)}/100)`, detail: 'Healthy pool age, transactions, and info.' })
    } else if (params.gtScore < 45) {
      score -= 15
      flags.push({ level: 'danger', label: `Low GT Score (${Math.round(params.gtScore)}/100)`, detail: 'Limited market history or weak onchain health.' })
    }
  }

  if (params.mintAuthority === 'no' || params.mintAuthority === null) {
    score += 8
    flags.push({ level: 'pass', label: 'Mint Authority Renounced', detail: 'Supply cannot be arbitrarily inflated.' })
  } else {
    score -= 18
    flags.push({ level: 'warn', label: 'Active Mint Authority', detail: 'Issuer can mint additional supply (normal for USDC/USDT, risky for memecoins).' })
  }

  if (params.freezeAuthority === 'no' || params.freezeAuthority === null) {
    score += 7
    flags.push({ level: 'pass', label: 'Freeze Authority Disabled', detail: 'Token accounts cannot be frozen by issuer.' })
  } else {
    score -= 15
    flags.push({ level: 'warn', label: 'Active Freeze Authority', detail: 'Issuer retains ability to freeze token accounts.' })
  }

  if (params.isHoneypot === 'yes') {
    score = Math.min(score, 10)
    flags.push({ level: 'danger', label: 'Honeypot Detected', detail: 'CoinGecko security flags indicate buyers may not be able to sell.' })
  }

  if (params.isNsfw) {
    score -= 15
    flags.push({ level: 'warn', label: 'Flagged Metadata', detail: 'Token metadata is flagged NSFW.' })
  }

  if (typeof params.top10Pct === 'number') {
    if (params.top10Pct > 65) {
      score -= 20
      flags.push({
        level: 'danger',
        label: `High Holder Concentration (${params.top10Pct.toFixed(1)}%)`,
        detail: 'Top 10 wallets hold over 65% of supply.',
      })
    } else if (params.top10Pct > 40) {
      flags.push({
        level: 'warn',
        label: `Moderate Concentration (${params.top10Pct.toFixed(1)}%)`,
        detail: 'Top 10 wallets hold a notable share (may include CEX/treasury wallets).',
      })
    } else {
      score += 10
      flags.push({
        level: 'pass',
        label: `Healthy Distribution (Top 10: ${params.top10Pct.toFixed(1)}%)`,
        detail: 'Supply is well distributed across holders.',
      })
    }
  }

  if (typeof params.reserveUsd === 'number') {
    if (params.reserveUsd < 15_000) {
      score -= 25
      flags.push({
        level: 'danger',
        label: `Thin Liquidity ($${Math.round(params.reserveUsd).toLocaleString()})`,
        detail: 'Low DEX pool depth—high slippage risk.',
      })
    } else if (params.reserveUsd >= 250_000) {
      score += 10
      flags.push({
        level: 'pass',
        label: `Strong Pool Liquidity ($${Math.round(params.reserveUsd).toLocaleString()})`,
        detail: 'Sufficient DEX liquidity for everyday payments.',
      })
    }
  }

  if (typeof params.sellSharePct === 'number' && params.sellSharePct > 65) {
    score -= 10
    flags.push({
      level: 'warn',
      label: `Heavy Sell Pressure (${params.sellSharePct.toFixed(0)}% sells in 24h)`,
      detail: 'Recent DEX activity skews heavily toward sells.',
    })
  }

  const clamped = Math.max(0, Math.min(100, Math.round(score)))
  const hasDanger = flags.some((f) => f.level === 'danger')

  let verdict: SafetyCheckResult['verdict'] = 'SAFE'
  if (clamped < 45 || params.isHoneypot === 'yes') {
    verdict = 'HIGH_RISK'
  } else if (clamped < 72 || hasDanger) {
    verdict = 'CAUTION'
  }

  const summary =
    verdict === 'SAFE'
      ? 'Looks solid for Solana payments based on live CoinGecko onchain security & liquidity checks.'
      : verdict === 'CAUTION'
        ? 'Proceed carefully—review the liquidity, authority, or holder flags before transacting.'
        : 'High risk detected—weak liquidity, security flags, or extreme holder concentration.'

  return { verdict, score: clamped, summary, flags }
}

export async function getTokenIntelligenceAndSafety(mintOrSymbol: string) {
  const known = findTokenByMintOrSymbol(mintOrSymbol)
  const mint = known?.mainnetMint ?? mintOrSymbol.trim()

  return cache.getOrSet(`cg:token-intel:${mint}`, 45_000, async () => {
    const [quote, infoRes, poolsRes] = await Promise.all([
      getTokenQuoteNgn(mint),
      cgFetch<{ data?: { attributes?: Record<string, unknown> } }>(
        `/onchain/networks/solana/tokens/${encodeURIComponent(mint)}/info`,
      ).catch(() => null),
      cgFetch<{ data?: Array<{ id?: string; attributes?: Record<string, unknown> }> }>(
        `/onchain/networks/solana/tokens/${encodeURIComponent(mint)}/pools`,
        { page: 1 },
      ).catch(() => null),
    ])

    const info = infoRes?.data?.attributes ?? {}
    const pools = (poolsRes?.data ?? []).slice(0, 5)
    const topPool = pools[0]?.attributes as Record<string, unknown> | undefined
    const topPoolAddress = (topPool?.address as string | undefined) ?? null

    const holders = (info.holders as { count?: number; distribution_percentage?: Record<string, string> } | undefined) ?? {}
    const top10Pct = holders.distribution_percentage?.top_10 ? Number(holders.distribution_percentage.top_10) : null

    const reserveUsd =
      quote.reserveUsd ??
      (topPool?.reserve_in_usd ? Number(topPool.reserve_in_usd) : null)

    const tx24h = (topPool?.transactions as { h24?: { buys?: number; sells?: number } } | undefined)?.h24
    const buys24h = Number(tx24h?.buys ?? 0)
    const sells24h = Number(tx24h?.sells ?? 0)
    const sellSharePct = buys24h + sells24h > 0 ? (sells24h / (buys24h + sells24h)) * 100 : null

    const safety = evaluateTokenSafety({
      gtVerified: Boolean(info.gt_verified ?? known),
      gtScore: typeof info.gt_score === 'number' ? info.gt_score : null,
      mintAuthority: (info.mint_authority as string | null) ?? null,
      freezeAuthority: (info.freeze_authority as string | null) ?? null,
      isHoneypot: (info.is_honeypot as string | null) ?? null,
      isNsfw: Boolean(info.is_nsfw),
      top10Pct,
      reserveUsd,
      sellSharePct,
      isNativeSol: Boolean(known?.isNative),
    })

    return {
      mint,
      symbol: (info.symbol as string) || quote.symbol,
      name: (info.name as string) || quote.name,
      decimals: Number(info.decimals ?? quote.decimals ?? 6),
      logoUrl: (info.image_url as string) || known?.logoUrl || null,
      coingeckoId: (info.coingecko_coin_id as string) || known?.coingeckoId || null,
      description: typeof info.description === 'string' ? info.description.slice(0, 420) : null,
      priceNgn: quote.priceNgn,
      priceUsd: quote.priceUsd,
      usdToNgn: quote.usdToNgn,
      change24hPct: quote.change24hPct,
      volume24hUsd: quote.volume24hUsd ?? (topPool?.volume_usd ? Number((topPool.volume_usd as { h24?: string }).h24 ?? 0) : null),
      volume24hNgn:
        (quote.volume24hUsd ?? (topPool?.volume_usd ? Number((topPool.volume_usd as { h24?: string }).h24 ?? 0) : 0)) *
        quote.usdToNgn,
      liquidityUsd: reserveUsd,
      liquidityNgn: reserveUsd !== null ? reserveUsd * quote.usdToNgn : null,
      holdersCount: holders.count ?? null,
      holderDistribution: holders.distribution_percentage ?? null,
      security: {
        gtVerified: Boolean(info.gt_verified ?? known),
        gtScore: typeof info.gt_score === 'number' ? info.gt_score : null,
        mintAuthority: (info.mint_authority as string | null) ?? 'unknown',
        freezeAuthority: (info.freeze_authority as string | null) ?? 'unknown',
        isHoneypot: (info.is_honeypot as string | null) ?? 'unknown',
        developerHoldingPct: info.developer_holding_percentage ? Number(info.developer_holding_percentage) : null,
        buys24h,
        sells24h,
        sellSharePct,
      },
      safety,
      topPoolAddress,
      topPools: pools.map((p) => {
        const a = p.attributes ?? {}
        const rUsd = Number(a.reserve_in_usd ?? 0)
        return {
          address: String(a.address ?? ''),
          name: String(a.name ?? ''),
          reserveUsd: rUsd,
          reserveNgn: rUsd * quote.usdToNgn,
          volume24hUsd: Number((a.volume_usd as { h24?: string } | undefined)?.h24 ?? 0),
          priceChange24hPct: Number((a.price_change_percentage as { h24?: string } | undefined)?.h24 ?? 0),
        }
      }),
      observedAt: new Date().toISOString(),
      attribution: COINGECKO_ATTRIBUTION,
    }
  })
}

export async function getTokenOhlcvNgn(mintOrSymbol: string, range: '1h' | '24h' | '7d' = '24h') {
  const intel = await getTokenIntelligenceAndSafety(mintOrSymbol)
  const usdToNgn = intel.usdToNgn

  if (!intel.topPoolAddress) {
    return {
      mint: intel.mint,
      symbol: intel.symbol,
      range,
      candles: [],
      observedAt: new Date().toISOString(),
      attribution: COINGECKO_ATTRIBUTION,
    }
  }

  const timeframe = range === '1h' ? 'minute' : range === '24h' ? 'hour' : 'day'
  const aggregate = range === '1h' ? '5' : '1'
  const limit = range === '1h' ? 12 : range === '24h' ? 24 : 14

  return cache.getOrSet(`cg:ohlcv:${intel.topPoolAddress}:${range}`, 60_000, async () => {
    const res = await cgFetch<{
      data?: { attributes?: { ohlcv_list?: number[][] } }
    }>(`/onchain/networks/solana/pools/${intel.topPoolAddress}/ohlcv/${timeframe}`, {
      aggregate,
      limit,
      currency: 'usd',
    })

    const rawList = res.data?.attributes?.ohlcv_list ?? []
    const candles = [...rawList].reverse().map(([ts, o, h, l, c, v]) => ({
      timestamp: ts * 1000,
      openNgn: o * usdToNgn,
      highNgn: h * usdToNgn,
      lowNgn: l * usdToNgn,
      closeNgn: c * usdToNgn,
      closeUsd: c,
      volumeUsd: v,
    }))

    return {
      mint: intel.mint,
      symbol: intel.symbol,
      poolAddress: intel.topPoolAddress,
      range,
      candles,
      observedAt: new Date().toISOString(),
      attribution: COINGECKO_ATTRIBUTION,
    }
  })
}

export async function getDiscoverSolanaMarket(params: { query?: string; filter?: string }) {
  const usdToNgn = await getUsdToNgnRate()
  const filter = params.filter || 'trending'
  const query = params.query?.trim()

  if (query) {
    // If user pasted a Solana mint address directly, return live token intelligence
    if (query.length >= 32 && query.length <= 44 && !query.includes(' ')) {
      const intel = await getTokenIntelligenceAndSafety(query)
      return {
        usdToNgn,
        items: [
          {
            id: intel.coingeckoId ?? intel.mint,
            mint: intel.mint,
            symbol: intel.symbol,
            name: intel.name,
            logoUrl: intel.logoUrl,
            priceNgn: intel.priceNgn,
            priceUsd: intel.priceUsd,
            change24hPct: intel.change24hPct,
            volume24hNgn: intel.volume24hNgn,
            liquidityNgn: intel.liquidityNgn,
            safetyVerdict: intel.safety.verdict,
          },
        ],
        observedAt: new Date().toISOString(),
        attribution: COINGECKO_ATTRIBUTION,
      }
    }

    const searchRes = await cache.getOrSet(`cg:search:${query.toLowerCase()}`, 60_000, () =>
      cgFetch<{
        data?: Array<{
          id?: string
          attributes?: Record<string, unknown>
        }>
      }>('/onchain/search/pools', {
        query,
        network: 'solana',
        page: 1,
      }),
    )

    const items = (searchRes.data ?? []).slice(0, 15).map((p) => {
      const a = p.attributes ?? {}
      const priceUsd = Number(a.base_token_price_usd ?? 0)
      const reserveUsd = Number(a.reserve_in_usd ?? 0)
      const volUsd = Number((a.volume_usd as { h24?: string } | undefined)?.h24 ?? 0)
      const changePct = Number((a.price_change_percentage as { h24?: string } | undefined)?.h24 ?? 0)
      const relBase = (p as { relationships?: { base_token?: { data?: { id?: string } } } }).relationships?.base_token?.data?.id
      const mint = relBase?.replace('solana_', '') ?? String(a.address ?? '')

      return {
        id: p.id ?? mint,
        mint,
        poolAddress: String(a.address ?? ''),
        symbol: String(a.name ?? '').split('/')[0]?.trim() || 'SPL',
        name: String(a.name ?? 'Solana Pool'),
        logoUrl: null as string | null,
        priceNgn: priceUsd * usdToNgn,
        priceUsd,
        change24hPct: changePct,
        volume24hNgn: volUsd * usdToNgn,
        liquidityNgn: reserveUsd * usdToNgn,
      }
    })

    return {
      usdToNgn,
      items,
      observedAt: new Date().toISOString(),
      attribution: COINGECKO_ATTRIBUTION,
    }
  }

  return cache.getOrSet(`cg:discover:${filter}`, 30_000, async () => {
    if (filter === 'megafilter' || filter === 'gainers') {
      // Brand-new Dec 1, 2026 CoinGecko Analyst+ Megafilter for Solana coins!
      const coins = await cgFetch<
        Array<{
          id: string
          symbol: string
          name: string
          image?: string
          current_price?: number
          price_change_percentage_24h?: number
          total_volume?: number
          market_cap?: number
        }>
      >('/coins/megafilter', {
        vs_currency: 'ngn',
        asset_platform_id: 'solana',
        order: filter === 'gainers' ? 'price_change_percentage_24h_desc' : 'volume_desc',
        per_page: 20,
        page: 1,
      }).catch(() => null)

      if (Array.isArray(coins) && coins.length > 0) {
        return {
          usdToNgn,
          items: coins.map((c) => {
            const known = findTokenByMintOrSymbol(c.id) ?? findTokenByMintOrSymbol(c.symbol)
            return {
              id: c.id,
              mint: known?.mainnetMint ?? c.id,
              symbol: c.symbol.toUpperCase(),
              name: c.name,
              logoUrl: c.image ?? null,
              priceNgn: Number(c.current_price ?? 0),
              priceUsd: Number(c.current_price ?? 0) / usdToNgn,
              change24hPct: typeof c.price_change_percentage_24h === 'number' ? c.price_change_percentage_24h : null,
              volume24hNgn: typeof c.total_volume === 'number' ? c.total_volume : null,
              liquidityNgn: typeof c.market_cap === 'number' ? c.market_cap : null,
            }
          }),
          observedAt: new Date().toISOString(),
          attribution: COINGECKO_ATTRIBUTION,
        }
      }
    }

    // Default: Trending Solana Pools on CoinGecko Onchain API
    const trending = await cgFetch<{
      data?: Array<{
        id?: string
        attributes?: Record<string, unknown>
        relationships?: { base_token?: { data?: { id?: string } } }
      }>
      included?: Array<{
        id?: string
        type?: string
        attributes?: Record<string, unknown>
      }>
    }>('/onchain/networks/solana/trending_pools', {
      include: 'base_token',
      duration: '24h',
      page: 1,
    })

    const tokenMap = new Map<string, Record<string, unknown>>()
    for (const inc of trending.included ?? []) {
      if (inc.id && inc.attributes) {
        tokenMap.set(inc.id, inc.attributes)
      }
    }

    const items = (trending.data ?? []).slice(0, 18).map((pool) => {
      const a = pool.attributes ?? {}
      const baseId = pool.relationships?.base_token?.data?.id ?? ''
      const baseToken = tokenMap.get(baseId)
      const mint = String(baseToken?.address ?? baseId.replace('solana_', ''))
      const priceUsd = Number(a.base_token_price_usd ?? 0)
      const reserveUsd = Number(a.reserve_in_usd ?? 0)
      const volUsd = Number((a.volume_usd as { h24?: string } | undefined)?.h24 ?? 0)
      const changePct = Number((a.price_change_percentage as { h24?: string } | undefined)?.h24 ?? 0)

      return {
        id: pool.id ?? mint,
        mint,
        poolAddress: String(a.address ?? ''),
        symbol: String(baseToken?.symbol ?? String(a.name ?? '').split('/')[0] ?? 'SPL').toUpperCase(),
        name: String(baseToken?.name ?? a.name ?? 'Solana Token'),
        logoUrl: (baseToken?.image_url as string | null) ?? null,
        priceNgn: priceUsd * usdToNgn,
        priceUsd,
        change24hPct: changePct,
        volume24hNgn: volUsd * usdToNgn,
        liquidityNgn: reserveUsd * usdToNgn,
      }
    })

    return {
      usdToNgn,
      items,
      observedAt: new Date().toISOString(),
      attribution: COINGECKO_ATTRIBUTION,
    }
  })
}

export async function getMainnetWalletIntelligence(walletAddress: string) {
  const usdToNgn = await getUsdToNgnRate()

  return cache.getOrSet(`cg:wallet-intel:${walletAddress}`, 20_000, async () => {
    const [balancesRes, pnlRes, transfersRes] = await Promise.all([
      cgFetch<{
        data?: {
          attributes?: {
            total_value_usd?: string | number
            balances?: Array<{
              network?: string
              token_type?: string
              address?: string
              symbol?: string
              name?: string
              decimals?: number
              balance?: string | null
              balance_raw?: string
              price_usd?: string | null
              value_usd?: string | null
              image_url?: string | null
            }>
          }
        }
      }>(`/onchain/wallets/${encodeURIComponent(walletAddress)}/balances`, {
        networks: 'solana',
      }).catch(() => null),
      cgFetch<{
        data?: {
          attributes?: {
            total_realized_pnl_usd?: string
            total_unrealized_pnl_usd?: string
            total_tokens?: number
            token_stats?: Array<{
              address: string
              symbol: string
              name: string
              realized_pnl_usd: string
              unrealized_pnl_usd: string | null
              total_buy_usd: string
              total_sell_usd: string
            }>
          }
        }
      }>(`/onchain/wallets/${encodeURIComponent(walletAddress)}/pnl`, {
        networks: 'solana',
        per_page: 25,
      }).catch(() => null),
      cgFetch<{
        data?: Array<{
          id?: string
          attributes?: Record<string, unknown>
        }>
      }>(`/onchain/networks/solana/wallets/${encodeURIComponent(walletAddress)}/transfers`, {
        per_page: 15,
      }).catch(() => null),
    ])

    const rawBalances = balancesRes?.data?.attributes?.balances ?? []
    const holdings = rawBalances
      .map((b) => {
        const balanceNum =
          b.balance !== null && b.balance !== undefined
            ? Number(b.balance)
            : b.balance_raw && b.decimals !== undefined
              ? Number(b.balance_raw) / Math.pow(10, b.decimals)
              : 0
        const priceUsd = b.price_usd ? Number(b.price_usd) : 0
        const valueUsd = b.value_usd ? Number(b.value_usd) : balanceNum * priceUsd
        return {
          mint: b.address ?? 'So11111111111111111111111111111111111111112',
          symbol: (b.symbol ?? 'SPL').toUpperCase(),
          name: b.name ?? b.symbol ?? 'Token',
          decimals: b.decimals ?? 6,
          balance: balanceNum,
          priceUsd,
          priceNgn: priceUsd * usdToNgn,
          valueUsd,
          valueNgn: valueUsd * usdToNgn,
          logoUrl: b.image_url ?? null,
          tokenType: b.token_type ?? 'spl',
        }
      })
      .filter((h) => h.balance > 0)
      .sort((a, b) => b.valueNgn - a.valueNgn)

    const totalValueUsd = balancesRes?.data?.attributes?.total_value_usd
      ? Number(balancesRes.data.attributes.total_value_usd)
      : holdings.reduce((acc, h) => acc + h.valueUsd, 0)

    const pnlAttrs = pnlRes?.data?.attributes
    const realizedPnlUsd = pnlAttrs?.total_realized_pnl_usd ? Number(pnlAttrs.total_realized_pnl_usd) : 0
    const unrealizedPnlUsd = pnlAttrs?.total_unrealized_pnl_usd ? Number(pnlAttrs.total_unrealized_pnl_usd) : 0

    return {
      walletAddress,
      usdToNgn,
      totalValueUsd,
      totalValueNgn: totalValueUsd * usdToNgn,
      holdings,
      pnl: {
        realizedPnlUsd,
        realizedPnlNgn: realizedPnlUsd * usdToNgn,
        unrealizedPnlUsd,
        unrealizedPnlNgn: unrealizedPnlUsd * usdToNgn,
        totalPnlNgn: (realizedPnlUsd + unrealizedPnlUsd) * usdToNgn,
        totalTokensTraded: pnlAttrs?.total_tokens ?? 0,
        topTokens: (pnlAttrs?.token_stats ?? []).slice(0, 8).map((t) => ({
          mint: t.address,
          symbol: t.symbol,
          name: t.name,
          realizedPnlNgn: Number(t.realized_pnl_usd ?? 0) * usdToNgn,
          unrealizedPnlNgn: t.unrealized_pnl_usd ? Number(t.unrealized_pnl_usd) * usdToNgn : 0,
        })),
      },
      recentTransfers: (transfersRes?.data ?? []).slice(0, 10).map((t) => ({
        id: t.id ?? '',
        ...(t.attributes ?? {}),
      })),
      observedAt: new Date().toISOString(),
      attribution: COINGECKO_ATTRIBUTION,
    }
  })
}

export async function getRwaMarketsNgn(assetType: 'all' | 'stock' | 'commodity' | 'etf' = 'all') {
  const usdToNgn = await getUsdToNgnRate()

  return cache.getOrSet(`cg:rwas:${assetType}`, 60_000, async () => {
    const raw = await cgFetch<
      Array<{
        id: string
        symbol: string
        name: string
        asset_type: 'stock' | 'commodity' | 'etf'
        image?: string
        tokenized_market_data?: {
          current_price?: number | null
          market_cap?: number | null
          total_volume?: number | null
          high_24h?: number | null
          low_24h?: number | null
          price_change_percentage_24h?: number | null
          price_change_percentage_7d_in_currency?: number | null
          last_updated?: string | null
          sparkline_in_7d?: { price?: number[] }
        }
      }>
    >('/rwas/markets', {
      ...(assetType !== 'all' ? { asset_type: assetType } : {}),
      order: 'market_cap_desc',
      per_page: 40,
      page: 1,
      sparkline: true,
      price_change_percentage: '24h,7d',
    })

    const items = (Array.isArray(raw) ? raw : [])
      .map((item) => {
        const md = item.tokenized_market_data ?? {}
        const priceUsd = Number(md.current_price ?? 0)
        const marketCapUsd = md.market_cap ? Number(md.market_cap) : null
        const volumeUsd = md.total_volume ? Number(md.total_volume) : null
        const sparkUsd = md.sparkline_in_7d?.price ?? []
        return {
          id: item.id,
          symbol: (item.symbol ?? '').toUpperCase(),
          name: item.name,
          assetType: item.asset_type,
          logoUrl: item.image ?? null,
          priceUsd,
          priceNgn: priceUsd * usdToNgn,
          marketCapNgn: marketCapUsd !== null ? marketCapUsd * usdToNgn : null,
          volume24hNgn: volumeUsd !== null ? volumeUsd * usdToNgn : null,
          change24hPct:
            typeof md.price_change_percentage_24h === 'number'
              ? md.price_change_percentage_24h
              : null,
          change7dPct:
            typeof md.price_change_percentage_7d_in_currency === 'number'
              ? md.price_change_percentage_7d_in_currency
              : null,
          sparklineNgn: sparkUsd.slice(-24).map((p) => p * usdToNgn),
          lastUpdated: md.last_updated ?? null,
        }
      })
      .filter((i) => i.priceUsd > 0)

    return {
      usdToNgn,
      assetType,
      items,
      observedAt: new Date().toISOString(),
      attribution: COINGECKO_ATTRIBUTION,
    }
  })
}

export async function getRwaDetailNgn(id: string) {
  const usdToNgn = await getUsdToNgnRate()

  return cache.getOrSet(`cg:rwa-detail:${id}`, 60_000, async () => {
    const [detail, tickersRes] = await Promise.all([
      cgFetch<Record<string, unknown>>(`/rwas/${encodeURIComponent(id)}`),
      cgFetch<{
        tickers?: Array<{
          base?: string
          target?: string
          market?: { name?: string }
          last?: number
          converted_last?: { usd?: number }
          converted_volume?: { usd?: number }
          trust_score?: string | null
          trade_url?: string | null
        }>
      }>(`/rwas/${encodeURIComponent(id)}/tickers`).catch(() => ({ tickers: [] })),
    ])

    const md = (detail.tokenized_market_data as Record<string, unknown> | undefined) ?? {}
    const priceUsd = Number(md.current_price ?? 0)
    const marketCapUsd = md.market_cap ? Number(md.market_cap) : null
    const volumeUsd = md.total_volume ? Number(md.total_volume) : null

    const tokens = Array.isArray(detail.tokens)
      ? (detail.tokens as Array<Record<string, unknown>>).slice(0, 8).map((t) => ({
          id: String(t.id ?? ''),
          symbol: String(t.symbol ?? '').toUpperCase(),
          name: String(t.name ?? ''),
          issuer: typeof t.issuer === 'string' ? t.issuer : null,
          platforms: (t.platforms as Record<string, string> | undefined) ?? {},
        }))
      : []

    const tickers = (tickersRes.tickers ?? []).slice(0, 8).map((tk) => {
      const pUsd = Number(tk.converted_last?.usd ?? tk.last ?? 0)
      const vUsd = Number(tk.converted_volume?.usd ?? 0)
      return {
        pair: `${tk.base ?? ''}/${tk.target ?? ''}`,
        venue: tk.market?.name ?? 'Exchange',
        priceUsd: pUsd,
        priceNgn: pUsd * usdToNgn,
        volume24hNgn: vUsd * usdToNgn,
        trustScore: tk.trust_score ?? null,
      }
    })

    return {
      id: String(detail.id ?? id),
      symbol: String(detail.symbol ?? '').toUpperCase(),
      name: String(detail.name ?? id),
      assetType: String(detail.asset_type ?? 'stock'),
      logoUrl: typeof detail.image === 'string' ? detail.image : null,
      description:
        typeof detail.description === 'string' ? detail.description.slice(0, 420) : null,
      usdToNgn,
      priceUsd,
      priceNgn: priceUsd * usdToNgn,
      marketCapNgn: marketCapUsd !== null ? marketCapUsd * usdToNgn : null,
      volume24hNgn: volumeUsd !== null ? volumeUsd * usdToNgn : null,
      change24hPct:
        typeof md.price_change_percentage_24h === 'number'
          ? md.price_change_percentage_24h
          : null,
      tokens,
      tickers,
      observedAt: new Date().toISOString(),
      attribution: COINGECKO_ATTRIBUTION,
    }
  })
}

export async function getTokenTopHoldersNgn(mintOrSymbol: string) {
  const known = findTokenByMintOrSymbol(mintOrSymbol)
  const mint = known?.mainnetMint ?? mintOrSymbol.trim()
  const usdToNgn = await getUsdToNgnRate()

  return cache.getOrSet(`cg:holders:${mint}`, 60_000, async () => {
    const res = await cgFetch<{
      data?: {
        attributes?: {
          holders?: Array<{
            rank?: number
            address?: string
            label?: string | null
            amount?: string
            percentage?: string
            value?: string
          }>
        }
      }
    }>(`/onchain/networks/solana/tokens/${encodeURIComponent(mint)}/top_holders`, {
      holders: 10,
    }).catch(() => null)

    const holders = (res?.data?.attributes?.holders ?? []).slice(0, 10).map((h, idx) => {
      const valueUsd = Number(h.value ?? 0)
      return {
        rank: h.rank ?? idx + 1,
        address: h.address ?? '',
        label: h.label ?? null,
        amount: Number(h.amount ?? 0),
        percentage: Number(h.percentage ?? 0),
        valueUsd,
        valueNgn: valueUsd * usdToNgn,
      }
    })

    return {
      mint,
      usdToNgn,
      holders,
      observedAt: new Date().toISOString(),
      attribution: COINGECKO_ATTRIBUTION,
    }
  })
}

export async function getTokenRecentTradesNgn(mintOrSymbol: string) {
  const intel = await getTokenIntelligenceAndSafety(mintOrSymbol)
  const usdToNgn = intel.usdToNgn

  if (!intel.topPoolAddress) {
    return {
      mint: intel.mint,
      poolAddress: null,
      buyCount: 0,
      sellCount: 0,
      buyVolumeNgn: 0,
      sellVolumeNgn: 0,
      buySharePct: 50,
      trades: [],
      observedAt: new Date().toISOString(),
      attribution: COINGECKO_ATTRIBUTION,
    }
  }

  return cache.getOrSet(`cg:pool-trades:${intel.topPoolAddress}`, 20_000, async () => {
    const res = await cgFetch<{
      data?: Array<{
        id?: string
        attributes?: {
          block_timestamp?: string
          tx_hash?: string
          tx_from_address?: string
          kind?: string
          volume_in_usd?: string
          is_anomalous?: boolean
        }
      }>
    }>(`/onchain/networks/solana/pools/${encodeURIComponent(intel.topPoolAddress!)}/trades`).catch(
      () => null,
    )

    let buyCount = 0
    let sellCount = 0
    let buyVolumeNgn = 0
    let sellVolumeNgn = 0

    const trades = (res?.data ?? []).slice(0, 15).map((item) => {
      const a = item.attributes ?? {}
      const kind: 'buy' | 'sell' = a.kind === 'sell' ? 'sell' : 'buy'
      const volumeUsd = Number(a.volume_in_usd ?? 0)
      const volumeNgn = volumeUsd * usdToNgn

      if (kind === 'buy') {
        buyCount += 1
        buyVolumeNgn += volumeNgn
      } else {
        sellCount += 1
        sellVolumeNgn += volumeNgn
      }

      return {
        id: item.id ?? a.tx_hash ?? Math.random().toString(),
        kind,
        volumeUsd,
        volumeNgn,
        timestamp: a.block_timestamp ?? new Date().toISOString(),
        txHash: a.tx_hash ?? '',
        wallet: a.tx_from_address ?? '',
        isAnomalous: Boolean(a.is_anomalous),
      }
    })

    const totalVol = buyVolumeNgn + sellVolumeNgn
    const buySharePct = totalVol > 0 ? (buyVolumeNgn / totalVol) * 100 : 50

    return {
      mint: intel.mint,
      poolAddress: intel.topPoolAddress,
      buyCount,
      sellCount,
      buyVolumeNgn,
      sellVolumeNgn,
      buySharePct,
      trades,
      observedAt: new Date().toISOString(),
      attribution: COINGECKO_ATTRIBUTION,
    }
  })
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

const FX_SHIELD_ASSETS = [
  {
    coingeckoId: 'usd-coin',
    symbol: 'USDC',
    name: 'US Dollar (USDC)',
    tagline: 'Digital dollar benchmark',
  },
  {
    coingeckoId: 'tether-gold',
    symbol: 'XAUT',
    name: 'Gold (XAUT)',
    tagline: '1 troy oz tokenized gold',
  },
  {
    coingeckoId: 'solana',
    symbol: 'SOL',
    name: 'Solana (SOL)',
    tagline: 'Native Solana asset',
  },
] as const

function downsampleSeries(values: number[], maxPoints: number): number[] {
  if (values.length <= maxPoints) return values
  const step = (values.length - 1) / (maxPoints - 1)
  const out: number[] = []
  for (let i = 0; i < maxPoints; i++) {
    out.push(values[Math.round(i * step)]!)
  }
  return out
}

export async function getNairaFxShield(days: 30 | 90 | 365 = 90, baseNgn = 500_000) {
  const safeBaseNgn = Number.isFinite(baseNgn) && baseNgn > 0 ? Math.min(baseNgn, 1_000_000_000) : 500_000

  const rawCharts = await cache.getOrSet(`cg:fx-shield:${days}`, 600_000, async () => {
    const entries = await Promise.all(
      FX_SHIELD_ASSETS.map(async (asset) => {
        const res = await cgFetch<{ prices?: Array<[number, number]> }>(
          `/coins/${encodeURIComponent(asset.coingeckoId)}/market_chart`,
          {
            vs_currency: 'ngn',
            days,
            interval: 'daily',
          },
        )
        const points = (res.prices ?? [])
          .filter((pair) => Array.isArray(pair) && pair.length >= 2 && Number.isFinite(pair[1]) && pair[1] > 0)
          .map((pair) => ({
            timestamp: pair[0],
            priceNgn: pair[1],
          }))
        return { asset, points }
      }),
    )

    return {
      entries,
      observedAt: new Date().toISOString(),
    }
  })

  const assets: FxShieldAssetSeries[] = rawCharts.entries.map(({ asset, points }) => {
    const startPriceNgn = points[0]?.priceNgn ?? 0
    const endPriceNgn = points[points.length - 1]?.priceNgn ?? startPriceNgn
    const ratio = startPriceNgn > 0 ? endPriceNgn / startPriceNgn : 1
    const changePct = (ratio - 1) * 100
    const endValueNgn = safeBaseNgn * ratio
    const deltaNgn = endValueNgn - safeBaseNgn

    const normalizedCurve =
      startPriceNgn > 0
        ? downsampleSeries(
            points.map((p) => safeBaseNgn * (p.priceNgn / startPriceNgn)),
            24,
          )
        : [safeBaseNgn]

    return {
      coingeckoId: asset.coingeckoId,
      symbol: asset.symbol,
      name: asset.name,
      tagline: asset.tagline,
      startPriceNgn,
      endPriceNgn,
      changePct,
      endValueNgn,
      deltaNgn,
      sparklineNgn: normalizedCurve,
    }
  })

  return {
    days,
    baseNgn: safeBaseNgn,
    assets,
    disclaimer:
      'Historical market data powered by CoinGecko. Past performance does not guarantee future results and is not financial advice.',
    observedAt: rawCharts.observedAt,
    attribution: COINGECKO_ATTRIBUTION,
  }
}
