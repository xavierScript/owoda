import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { COINGECKO_ATTRIBUTION, findTokenByMintOrSymbol, type SolanaClusterMode } from '../config.js'
import { prisma } from '../lib/prisma.js'
import { getCoreMarketRates, getTokenQuoteNgn } from '../services/coingecko.js'
import { isValidSolanaAddress, verifyDirectTransferOnChain } from '../services/solana.js'

function parseDecimalToRaw(amountStr: string, decimals: number): bigint {
  const cleaned = amountStr.trim()
  if (!/^\d+(\.\d+)?$/.test(cleaned)) {
    throw new Error('Invalid token amount format')
  }
  const [whole, frac = ''] = cleaned.split('.')
  const paddedFrac = frac.slice(0, decimals).padEnd(decimals, '0')
  return BigInt(whole + paddedFrac)
}

interface DepositRecord {
  id: string
  potId: string
  signature: string
  tokenAmount: string
  amountNgnAtDeposit: number
  verifiedAt: Date
}

interface PotWithDeposits {
  id: string
  walletAddress: string
  name: string
  targetNgn: number
  tokenMint: string
  tokenSymbol: string
  destinationAddress: string
  cluster: string
  targetDate: Date | null
  reminderDay: number | null
  createdAt: Date
  updatedAt: Date
  deposits: DepositRecord[]
}

function enrichSavingsPot(
  pot: PotWithDeposits,
  rateMap: Map<string, { priceNgn: number; logoUrl: string; decimals: number; isNative: boolean }>,
) {
  const tokenMeta = findTokenByMintOrSymbol(pot.tokenSymbol) ?? findTokenByMintOrSymbol(pot.tokenMint)
  const live = rateMap.get(pot.tokenSymbol.toUpperCase())
  const livePriceNgn = live?.priceNgn ?? 0
  const decimals = live?.decimals ?? tokenMeta?.decimals ?? 6
  const isNative = live?.isNative ?? Boolean(tokenMeta?.isNative)
  const logoUrl = live?.logoUrl ?? tokenMeta?.logoUrl ?? null

  let totalTokenAmount = 0
  let totalDepositedNgn = 0
  for (const deposit of pot.deposits) {
    totalTokenAmount += Number(deposit.tokenAmount) || 0
    totalDepositedNgn += deposit.amountNgnAtDeposit
  }

  const currentValueNgn = livePriceNgn > 0 ? totalTokenAmount * livePriceNgn : totalDepositedNgn
  const fxGainLossNgn = currentValueNgn - totalDepositedNgn
  const fxGainLossPct = totalDepositedNgn > 0 ? (fxGainLossNgn / totalDepositedNgn) * 100 : 0
  const progressPct = pot.targetNgn > 0 ? Math.min(100, (currentValueNgn / pot.targetNgn) * 100) : 0
  const remainingNgn = Math.max(0, pot.targetNgn - currentValueNgn)

  return {
    id: pot.id,
    walletAddress: pot.walletAddress,
    name: pot.name,
    targetNgn: pot.targetNgn,
    tokenMint: pot.tokenMint,
    tokenSymbol: pot.tokenSymbol,
    destinationAddress: pot.destinationAddress,
    cluster: pot.cluster as SolanaClusterMode,
    targetDate: pot.targetDate ? pot.targetDate.toISOString() : null,
    reminderDay: pot.reminderDay,
    decimals,
    isNative,
    logoUrl,
    livePriceNgn,
    totalTokenAmount,
    totalDepositedNgn,
    currentValueNgn,
    fxGainLossNgn,
    fxGainLossPct,
    progressPct,
    remainingNgn,
    depositCount: pot.deposits.length,
    deposits: pot.deposits.map((d) => ({
      id: d.id,
      signature: d.signature,
      tokenAmount: d.tokenAmount,
      amountNgnAtDeposit: d.amountNgnAtDeposit,
      verifiedAt: d.verifiedAt.toISOString(),
    })),
    createdAt: pot.createdAt.toISOString(),
    updatedAt: pot.updatedAt.toISOString(),
  }
}

export async function savingsRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/savings/:walletAddress', async (request, reply) => {
    const params = z.object({ walletAddress: z.string().min(32).max(64) }).parse(request.params)
    const query = z
      .object({
        cluster: z.enum(['devnet', 'mainnet']).optional(),
      })
      .parse(request.query)

    if (!isValidSolanaAddress(params.walletAddress)) {
      return reply.status(400).send({ error: 'Invalid Solana wallet address.' })
    }

    const [pots, coreRates] = await Promise.all([
      prisma.savingsPot.findMany({
        where: {
          walletAddress: params.walletAddress,
          ...(query.cluster ? { cluster: query.cluster } : {}),
        },
        include: {
          deposits: {
            orderBy: { verifiedAt: 'desc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      getCoreMarketRates().catch(() => null),
    ])

    const rateMap = new Map<string, { priceNgn: number; logoUrl: string; decimals: number; isNative: boolean }>()
    for (const token of coreRates?.tokens ?? []) {
      rateMap.set(token.symbol.toUpperCase(), {
        priceNgn: token.priceNgn,
        logoUrl: token.logoUrl,
        decimals: token.decimals,
        isNative: token.isNative,
      })
    }

    const enrichedPots = pots.map((pot) => enrichSavingsPot(pot, rateMap))
    const totalDepositedNgn = enrichedPots.reduce((acc, p) => acc + p.totalDepositedNgn, 0)
    const totalCurrentValueNgn = enrichedPots.reduce((acc, p) => acc + p.currentValueNgn, 0)
    const totalFxGainLossNgn = totalCurrentValueNgn - totalDepositedNgn

    return {
      walletAddress: params.walletAddress,
      cluster: query.cluster ?? 'all',
      summary: {
        potCount: enrichedPots.length,
        totalDepositedNgn,
        totalCurrentValueNgn,
        totalFxGainLossNgn,
        totalFxGainLossPct: totalDepositedNgn > 0 ? (totalFxGainLossNgn / totalDepositedNgn) * 100 : 0,
      },
      pots: enrichedPots,
      observedAt: coreRates?.observedAt ?? new Date().toISOString(),
      attribution: COINGECKO_ATTRIBUTION,
    }
  })

  app.post('/api/savings', async (request, reply) => {
    const body = z
      .object({
        walletAddress: z.string().min(32).max(64),
        name: z.string().trim().min(1).max(40),
        targetNgn: z.number().positive().max(1_000_000_000),
        tokenSymbol: z.string().trim().min(2).max(12),
        destinationAddress: z.string().min(32).max(64).optional(),
        cluster: z.enum(['devnet', 'mainnet']).default('devnet'),
        targetDate: z.string().datetime().optional().nullable(),
        reminderDay: z.number().int().min(0).max(6).optional().nullable(),
      })
      .parse(request.body)

    if (!isValidSolanaAddress(body.walletAddress)) {
      return reply.status(400).send({ error: 'Invalid Solana wallet address.' })
    }

    const destinationAddress = body.destinationAddress ?? body.walletAddress
    if (!isValidSolanaAddress(destinationAddress)) {
      return reply.status(400).send({ error: 'Invalid savings destination address.' })
    }

    const token = findTokenByMintOrSymbol(body.tokenSymbol)
    if (!token) {
      return reply.status(400).send({ error: `Unsupported savings token: ${body.tokenSymbol}` })
    }

    const tokenMint = body.cluster === 'devnet' ? token.devnetMint : token.mainnetMint
    if (!tokenMint) {
      return reply.status(400).send({
        error: `${token.symbol} is available on Mainnet. On Devnet, choose SOL or USDC for Target Save.`,
      })
    }

    const created = await prisma.savingsPot.create({
      data: {
        walletAddress: body.walletAddress,
        name: body.name,
        targetNgn: body.targetNgn,
        tokenMint,
        tokenSymbol: token.symbol,
        destinationAddress,
        cluster: body.cluster,
        targetDate: body.targetDate ? new Date(body.targetDate) : null,
        reminderDay: body.reminderDay ?? null,
      },
      include: { deposits: true },
    })

    const coreRates = await getCoreMarketRates().catch(() => null)
    const rateMap = new Map<string, { priceNgn: number; logoUrl: string; decimals: number; isNative: boolean }>()
    for (const t of coreRates?.tokens ?? []) {
      rateMap.set(t.symbol.toUpperCase(), {
        priceNgn: t.priceNgn,
        logoUrl: t.logoUrl,
        decimals: t.decimals,
        isNative: t.isNative,
      })
    }

    return reply.status(201).send({
      pot: enrichSavingsPot(created, rateMap),
      attribution: COINGECKO_ATTRIBUTION,
    })
  })

  app.post('/api/savings/:potId/deposit', async (request, reply) => {
    const params = z.object({ potId: z.string().min(1).max(64) }).parse(request.params)
    const body = z
      .object({
        walletAddress: z.string().min(32).max(64),
        signature: z.string().min(32).max(128),
        tokenAmount: z.string().min(1).max(32),
      })
      .parse(request.body)

    const pot = await prisma.savingsPot.findUnique({
      where: { id: params.potId },
      include: { deposits: { orderBy: { verifiedAt: 'desc' } } },
    })

    if (!pot) {
      return reply.status(404).send({ error: 'Savings goal not found.' })
    }

    if (pot.walletAddress !== body.walletAddress) {
      return reply.status(403).send({ error: 'Wallet does not own this savings goal.' })
    }

    const token = findTokenByMintOrSymbol(pot.tokenSymbol) ?? findTokenByMintOrSymbol(pot.tokenMint)
    const decimals = token?.decimals ?? 6
    const isNativeSol = Boolean(token?.isNative) || pot.tokenSymbol.toUpperCase() === 'SOL'

    let expectedRawAmount: bigint
    try {
      expectedRawAmount = parseDecimalToRaw(body.tokenAmount, decimals)
      if (expectedRawAmount <= 0n) {
        return reply.status(400).send({ error: 'Deposit amount must be greater than zero.' })
      }
    } catch {
      return reply.status(400).send({ error: 'Invalid deposit token amount.' })
    }

    // Idempotent handling if the same transaction signature was already verified for this pot
    const existing = await prisma.savingsDeposit.findUnique({
      where: { signature: body.signature },
    })
    if (existing) {
      if (existing.potId !== pot.id) {
        return reply.status(409).send({ error: 'Transaction signature is already attached to another savings goal.' })
      }
      const coreRates = await getCoreMarketRates().catch(() => null)
      const rateMap = new Map<string, { priceNgn: number; logoUrl: string; decimals: number; isNative: boolean }>()
      for (const t of coreRates?.tokens ?? []) {
        rateMap.set(t.symbol.toUpperCase(), {
          priceNgn: t.priceNgn,
          logoUrl: t.logoUrl,
          decimals: t.decimals,
          isNative: t.isNative,
        })
      }
      return {
        deposit: {
          id: existing.id,
          signature: existing.signature,
          tokenAmount: existing.tokenAmount,
          amountNgnAtDeposit: existing.amountNgnAtDeposit,
          verifiedAt: existing.verifiedAt.toISOString(),
        },
        pot: enrichSavingsPot(pot, rateMap),
        attribution: COINGECKO_ATTRIBUTION,
      }
    }

    const verification = await verifyDirectTransferOnChain({
      txSignature: body.signature,
      cluster: (pot.cluster === 'mainnet' ? 'mainnet' : 'devnet') as SolanaClusterMode,
      expectedRecipient: pot.destinationAddress,
      expectedTokenMint: pot.tokenMint,
      expectedRawAmount,
      isNativeSol,
    })

    if (!verification.verified) {
      return reply.status(400).send({
        error: verification.reason ?? 'Savings deposit could not be verified on Solana.',
      })
    }

    const quote = await getTokenQuoteNgn(pot.tokenSymbol)
    const numericAmount = Number(body.tokenAmount)
    const amountNgnAtDeposit = numericAmount * quote.priceNgn

    const deposit = await prisma.savingsDeposit.create({
      data: {
        potId: pot.id,
        signature: body.signature,
        tokenAmount: body.tokenAmount,
        amountNgnAtDeposit,
      },
    })

    const [updatedPot, coreRates] = await Promise.all([
      prisma.savingsPot.findUniqueOrThrow({
        where: { id: pot.id },
        include: { deposits: { orderBy: { verifiedAt: 'desc' } } },
      }),
      getCoreMarketRates().catch(() => null),
    ])

    const rateMap = new Map<string, { priceNgn: number; logoUrl: string; decimals: number; isNative: boolean }>()
    for (const t of coreRates?.tokens ?? []) {
      rateMap.set(t.symbol.toUpperCase(), {
        priceNgn: t.priceNgn,
        logoUrl: t.logoUrl,
        decimals: t.decimals,
        isNative: t.isNative,
      })
    }

    return reply.status(201).send({
      deposit: {
        id: deposit.id,
        signature: deposit.signature,
        tokenAmount: deposit.tokenAmount,
        amountNgnAtDeposit: deposit.amountNgnAtDeposit,
        verifiedAt: deposit.verifiedAt.toISOString(),
      },
      pot: enrichSavingsPot(updatedPot, rateMap),
      attribution: COINGECKO_ATTRIBUTION,
    })
  })

  app.delete('/api/savings/:potId', async (request, reply) => {
    const params = z.object({ potId: z.string().min(1).max(64) }).parse(request.params)
    const query = z.object({ walletAddress: z.string().min(32).max(64) }).parse(request.query)

    const pot = await prisma.savingsPot.findUnique({ where: { id: params.potId } })
    if (!pot) {
      return reply.status(404).send({ error: 'Savings goal not found.' })
    }
    if (pot.walletAddress !== query.walletAddress) {
      return reply.status(403).send({ error: 'Wallet does not own this savings goal.' })
    }

    await prisma.savingsPot.delete({ where: { id: pot.id } })
    return { deleted: true, potId: pot.id }
  })
}
