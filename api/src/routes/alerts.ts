import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { COINGECKO_ATTRIBUTION, findTokenByMintOrSymbol } from '../config.js'
import { prisma } from '../lib/prisma.js'
import { getTokenQuoteNgn } from '../services/coingecko.js'
import { evaluateAllPriceAlerts } from '../services/priceWatch.js'
import { isValidSolanaAddress } from '../services/solana.js'

export async function alertRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/alerts/:walletAddress', async (request, reply) => {
    const { walletAddress } = z.object({ walletAddress: z.string() }).parse(request.params)
    if (!isValidSolanaAddress(walletAddress)) {
      return reply.status(400).send({ error: 'Invalid wallet address.' })
    }

    const alerts = await prisma.priceAlert.findMany({
      where: { walletAddress },
      orderBy: { createdAt: 'desc' },
    })

    return { alerts, attribution: COINGECKO_ATTRIBUTION }
  })

  app.post('/api/alerts', async (request, reply) => {
    const body = z
      .object({
        walletAddress: z.string(),
        tokenMintOrSymbol: z.string().min(2).max(64),
        conditionType: z.enum([
          'PRICE_NGN_ABOVE',
          'PRICE_NGN_BELOW',
          'CHANGE_24H_PCT',
          'LIQUIDITY_DROP_PCT',
        ]),
        threshold: z.number().positive(),
        cooldownMinutes: z.number().int().min(1).max(1440).default(30),
      })
      .parse(request.body)

    if (!isValidSolanaAddress(body.walletAddress)) {
      return reply.status(400).send({ error: 'Invalid wallet address.' })
    }

    const known = findTokenByMintOrSymbol(body.tokenMintOrSymbol)
    const quote = await getTokenQuoteNgn(body.tokenMintOrSymbol)

    const alert = await prisma.priceAlert.create({
      data: {
        walletAddress: body.walletAddress,
        tokenMint: known?.mainnetMint ?? quote.mint,
        coingeckoId: known?.coingeckoId ?? null,
        tokenSymbol: quote.symbol,
        conditionType: body.conditionType,
        threshold: body.threshold,
        baselineValue: body.conditionType === 'LIQUIDITY_DROP_PCT' ? (quote.reserveUsd ?? null) : quote.priceNgn,
        lastObservedValue: quote.priceNgn,
        cooldownMinutes: body.cooldownMinutes,
      },
    })

    return reply.status(201).send({ alert, currentPriceNgn: quote.priceNgn, attribution: COINGECKO_ATTRIBUTION })
  })

  app.patch('/api/alerts/:id', async (request, reply) => {
    const { id } = z.object({ id: z.string() }).parse(request.params)
    const body = z.object({ isActive: z.boolean() }).parse(request.body)

    const existing = await prisma.priceAlert.findUnique({ where: { id } })
    if (!existing) {
      return reply.status(404).send({ error: 'Alert not found.' })
    }

    const alert = await prisma.priceAlert.update({
      where: { id },
      data: { isActive: body.isActive },
    })
    return { alert }
  })

  app.delete('/api/alerts/:id', async (request, reply) => {
    const { id } = z.object({ id: z.string() }).parse(request.params)
    await prisma.priceAlert.delete({ where: { id } }).catch(() => null)
    return reply.status(204).send()
  })

  // Manual trigger endpoint (handy for live hackathon demos to evaluate alerts on demand!)
  app.post('/api/alerts/evaluate', async () => {
    const result = await evaluateAllPriceAlerts()
    return { ...result, evaluatedAt: new Date().toISOString() }
  })

  app.get('/api/notifications/:walletAddress', async (request, reply) => {
    const { walletAddress } = z.object({ walletAddress: z.string() }).parse(request.params)
    if (!isValidSolanaAddress(walletAddress)) {
      return reply.status(400).send({ error: 'Invalid wallet address.' })
    }

    const notifications = await prisma.alertNotification.findMany({
      where: { walletAddress },
      orderBy: { createdAt: 'desc' },
      take: 30,
    })

    return { notifications }
  })
}
