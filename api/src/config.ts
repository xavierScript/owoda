import 'dotenv/config'

export type SolanaClusterMode = 'devnet' | 'mainnet'

export interface SupportedToken {
  symbol: string
  name: string
  coingeckoId: string
  mainnetMint: string
  devnetMint: string | null
  decimals: number
  isNative?: boolean
  isSeekerEcosystem?: boolean
  logoUrl: string
}

export const COINGECKO_ATTRIBUTION = {
  source: 'coingecko' as const,
  label: 'Data provided by CoinGecko',
  url: 'https://www.coingecko.com',
}

export const SUPPORTED_TOKENS: SupportedToken[] = [
  {
    symbol: 'SOL',
    name: 'Solana',
    coingeckoId: 'solana',
    mainnetMint: 'So11111111111111111111111111111111111111112',
    devnetMint: 'So11111111111111111111111111111111111111112',
    decimals: 9,
    isNative: true,
    logoUrl: 'https://coin-images.coingecko.com/coins/images/4128/small/solana.png',
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    coingeckoId: 'usd-coin',
    mainnetMint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    // Official Circle Devnet USDC mint
    devnetMint: '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU',
    decimals: 6,
    logoUrl: 'https://coin-images.coingecko.com/coins/images/6319/small/usdc.png',
  },
  {
    symbol: 'SKR',
    name: 'Seeker',
    coingeckoId: 'seeker',
    mainnetMint: 'SKRbvo6Gf7GondiT3BbTfuRDPqLWei4j2Qy2NPGZhW3',
    devnetMint: null,
    decimals: 6,
    isSeekerEcosystem: true,
    logoUrl: 'https://coin-images.coingecko.com/coins/images/55698/small/skr.png',
  },
  {
    symbol: 'USDT',
    name: 'Tether',
    coingeckoId: 'tether',
    mainnetMint: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
    devnetMint: null,
    decimals: 6,
    logoUrl: 'https://coin-images.coingecko.com/coins/images/325/small/Tether.png',
  },
  {
    symbol: 'BONK',
    name: 'Bonk',
    coingeckoId: 'bonk',
    mainnetMint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
    devnetMint: null,
    decimals: 5,
    logoUrl: 'https://coin-images.coingecko.com/coins/images/28600/small/bonk.jpg',
  },
  {
    symbol: 'JUP',
    name: 'Jupiter',
    coingeckoId: 'jupiter-exchange-solana',
    mainnetMint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
    devnetMint: null,
    decimals: 6,
    logoUrl: 'https://coin-images.coingecko.com/coins/images/34188/small/jup.png',
  },
]

export function findTokenByMintOrSymbol(mintOrSymbol: string): SupportedToken | undefined {
  const q = mintOrSymbol.trim()
  const upper = q.toUpperCase()
  return SUPPORTED_TOKENS.find(
    (t) =>
      t.symbol.toUpperCase() === upper ||
      t.mainnetMint === q ||
      (t.devnetMint && t.devnetMint === q) ||
      t.coingeckoId === q.toLowerCase(),
  )
}

export const OWODA_POS_FEE_BPS = 25 // 0.25% merchant POS settlement fee
export const OWODA_POS_FEE_CAP_NGN = 500 // ₦500 maximum fee per invoice

export const env = {
  port: Number(process.env.PORT ?? 3000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  databaseUrl: process.env.DATABASE_URL ?? '',
  coingeckoApiKey: process.env.COINGECKO_API_KEY ?? '',
  coingeckoApiTier: (process.env.COINGECKO_API_TIER ?? 'pro') as 'pro' | 'demo',
  solanaDevnetRpcUrl: process.env.SOLANA_DEVNET_RPC_URL ?? 'https://api.devnet.solana.com',
  solanaMainnetRpcUrl: process.env.SOLANA_MAINNET_RPC_URL ?? 'https://api.mainnet-beta.solana.com',
  owodaTreasuryAddress:
    process.env.OWODA_TREASURY_ADDRESS ?? 'ACzwjEnYq9YkupWfv3QKy8FjmsgFJ66WPMoDzyfd4rNR',
  siwsDomain: process.env.SIWS_DOMAIN ?? 'useowoda.vercel.app',
  siwsUri: process.env.SIWS_URI ?? 'https://useowoda.vercel.app',
  allowedOrigins: process.env.ALLOWED_ORIGINS ?? '*',
}
