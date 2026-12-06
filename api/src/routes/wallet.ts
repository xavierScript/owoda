import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { COINGECKO_ATTRIBUTION, SUPPORTED_TOKENS, type SolanaClusterMode } from '../config.js'
import { prisma } from '../lib/prisma.js'
import { getCoreMarketRates, getMainnetWalletIntelligence } from '../services/coingecko.js'
import { getClusterRpcBalances, isValidSolanaAddress } from '../services/solana.js'

// Public, active Solana mainnet showcase address for judges testing with an empty devnet Fake Wallet
const DEMO_MAINNET_ADDRESS = 'vines1vzrYbzLMRdu58ou5XTby4qAqVRLmqo36NKPTg'

export async function walletRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/wallet/:address/portfolio', async (request, reply) => {
    const { address } = z.object({ address: z.string() }).parse(request.params)
    const { cluster, previewDemo } = z
      .object({
        cluster: z.enum(['devnet', 'mainnet']).optional(),
        previewDemo: z.enum(['true', 'false']).optional(),
      })
      .parse(request.query)

    const targetAddress = previewDemo === 'true' ? DEMO_MAINNET_ADDRESS : address
    if (!isValidSolanaAddress(targetAddress)) {
      return reply.status(400).send({ error: 'Invalid Solana wallet address.' })
    }

    const activeCluster: SolanaClusterMode = previewDemo === 'true' ? 'mainnet' : (cluster ?? 'devnet')

    if (activeCluster === 'mainnet') {
      const intel = await getMainnetWalletIntelligence(targetAddress)
      return {
        ...intel,
        cluster: 'mainnet',
        isDemoPreview: previewDemo === 'true',
      }
    }

    // On devnet: read real devnet RPC balances and value them using live CoinGecko NGN rates,
    // plus optionally attach mainnet CoinGecko PnL for the same wallet if available.
    const [rpcBalances, rates, mainnetIntel] = await Promise.all([
      getClusterRpcBalances(targetAddress, 'devnet'),
      getCoreMarketRates(),
      getMainnetWalletIntelligence(targetAddress).catch(() => null),
    ])

    const solRate = rates.tokens.find((t) => t.symbol === 'SOL')
    const holdings: Array<{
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
    }> = []

    if (rpcBalances.solBalance > 0 || true) {
      const pUsd = solRate?.priceUsd ?? 0
      const pNgn = solRate?.priceNgn ?? 0
      holdings.push({
        mint: 'So11111111111111111111111111111111111111112',
        symbol: 'SOL',
        name: 'Solana (Devnet)',
        decimals: 9,
        balance: rpcBalances.solBalance,
        priceUsd: pUsd,
        priceNgn: pNgn,
        valueUsd: rpcBalances.solBalance * pUsd,
        valueNgn: rpcBalances.solBalance * pNgn,
        logoUrl: solRate?.logoUrl ?? null,
        tokenType: 'native',
      })
    }

    for (const spl of rpcBalances.splBalances) {
      const matched = SUPPORTED_TOKENS.find((t) => t.devnetMint === spl.mint || t.mainnetMint === spl.mint)
      const rate = matched ? rates.tokens.find((r) => r.symbol === matched.symbol) : undefined
      const pUsd = rate?.priceUsd ?? 0
      const pNgn = rate?.priceNgn ?? 0
      holdings.push({
        mint: spl.mint,
        symbol: matched?.symbol ?? 'SPL',
        name: matched ? `${matched.name} (Devnet)` : `Token ${spl.mint.slice(0, 6)}`,
        decimals: spl.decimals,
        balance: spl.amount,
        priceUsd: pUsd,
        priceNgn: pNgn,
        valueUsd: spl.amount * pUsd,
        valueNgn: spl.amount * pNgn,
        logoUrl: matched?.logoUrl ?? null,
        tokenType: 'spl',
      })
    }

    const totalValueUsd = holdings.reduce((s, h) => s + h.valueUsd, 0)
    const totalValueNgn = holdings.reduce((s, h) => s + h.valueNgn, 0)

    const recentPayments = await prisma.payment.findMany({
      where: {
        OR: [{ payerAddress: targetAddress }, { recipientAddress: targetAddress }],
      },
      orderBy: { verifiedAt: 'desc' },
      take: 10,
      include: { invoice: true },
    })

    return {
      walletAddress: targetAddress,
      cluster: 'devnet',
      isDemoPreview: false,
      usdToNgn: rates.usdToNgn,
      totalValueUsd,
      totalValueNgn,
      holdings,
      pnl: mainnetIntel?.pnl ?? {
        realizedPnlUsd: 0,
        realizedPnlNgn: 0,
        unrealizedPnlUsd: 0,
        unrealizedPnlNgn: 0,
        totalPnlNgn: 0,
        totalTokensTraded: 0,
        topTokens: [],
      },
      recentPayments,
      observedAt: new Date().toISOString(),
      attribution: COINGECKO_ATTRIBUTION,
    }
  })

  app.get('/api/wallet/:address/profile', async (request, reply) => {
    const { address } = z.object({ address: z.string() }).parse(request.params)
    if (!isValidSolanaAddress(address)) {
      return reply.status(400).send({ error: 'Invalid Solana wallet address.' })
    }

    const profile = await prisma.walletProfile.upsert({
      where: { address },
      update: {},
      create: { address },
    })

    return { profile }
  })

  app.put('/api/wallet/:address/profile', async (request, reply) => {
    const { address } = z.object({ address: z.string() }).parse(request.params)
    if (!isValidSolanaAddress(address)) {
      return reply.status(400).send({ error: 'Invalid Solana wallet address.' })
    }

    const body = z
      .object({
        mode: z.enum(['BUYER', 'MERCHANT']).optional(),
        businessName: z.string().trim().max(80).nullable().optional(),
        businessCategory: z.string().trim().max(50).nullable().optional(),
        pushToken: z.string().trim().max(180).nullable().optional(),
      })
      .parse(request.body)

    const profile = await prisma.walletProfile.upsert({
      where: { address },
      update: {
        ...(body.mode !== undefined ? { mode: body.mode } : {}),
        ...(body.businessName !== undefined ? { businessName: body.businessName } : {}),
        ...(body.businessCategory !== undefined ? { businessCategory: body.businessCategory } : {}),
        ...(body.pushToken !== undefined ? { pushToken: body.pushToken } : {}),
      },
      create: {
        address,
        mode: body.mode ?? 'BUYER',
        businessName: body.businessName ?? null,
        businessCategory: body.businessCategory ?? null,
        pushToken: body.pushToken ?? null,
      },
    })

    return { profile }
  })
}
