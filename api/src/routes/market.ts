import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import {
  getCoreMarketRates,
  getDiscoverSolanaMarket,
  getNairaFxShield,
  getRwaDetailNgn,
  getRwaMarketsNgn,
  getTokenIntelligenceAndSafety,
  getTokenOhlcvNgn,
  getTokenRecentTradesNgn,
  getTokenTopHoldersNgn,
} from '../services/coingecko.js'

export async function marketRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/market/rates', async () => {
    return await getCoreMarketRates()
  })

  app.get('/api/market/fx-shield', async (request, reply) => {
    const query = z
      .object({
        days: z.coerce
          .number()
          .refine((v): v is 30 | 90 | 365 => v === 30 || v === 90 || v === 365, {
            message: 'days must be 30, 90, or 365',
          })
          .optional(),
        baseNgn: z.coerce.number().positive().max(1_000_000_000).optional(),
      })
      .parse(request.query)

    try {
      return await getNairaFxShield(query.days ?? 90, query.baseNgn ?? 500_000)
    } catch (error) {
      return reply.status(502).send({
        error: 'Unable to fetch historical NGN FX Shield data from CoinGecko',
        detail: error instanceof Error ? error.message : String(error),
      })
    }
  })

  app.get('/api/market/discover', async (request) => {
    const query = z
      .object({
        q: z.string().max(80).optional(),
        filter: z.enum(['trending', 'megafilter', 'gainers']).optional(),
      })
      .parse(request.query)

    return await getDiscoverSolanaMarket({
      query: query.q,
      filter: query.filter,
    })
  })

  app.get('/api/market/rwas', async (request, reply) => {
    const query = z
      .object({
        type: z.enum(['all', 'stock', 'commodity', 'etf']).optional(),
      })
      .parse(request.query)

    try {
      return await getRwaMarketsNgn(query.type ?? 'all')
    } catch (error) {
      return reply.status(502).send({
        error: 'Unable to fetch tokenized RWA markets from CoinGecko',
        detail: error instanceof Error ? error.message : String(error),
      })
    }
  })

  app.get('/api/market/rwas/:id', async (request, reply) => {
    const params = z.object({ id: z.string().min(1).max(80) }).parse(request.params)
    try {
      return await getRwaDetailNgn(params.id)
    } catch (error) {
      return reply.status(502).send({
        error: 'Unable to fetch RWA details from CoinGecko',
        detail: error instanceof Error ? error.message : String(error),
      })
    }
  })

  app.get('/api/market/token/:mint', async (request, reply) => {
    const params = z.object({ mint: z.string().min(2).max(64) }).parse(request.params)
    try {
      return await getTokenIntelligenceAndSafety(params.mint)
    } catch (error) {
      return reply.status(502).send({
        error: 'Unable to fetch token intelligence from CoinGecko',
        detail: error instanceof Error ? error.message : String(error),
      })
    }
  })

  app.get('/api/market/token/:mint/ohlcv', async (request, reply) => {
    const params = z.object({ mint: z.string().min(2).max(64) }).parse(request.params)
    const query = z
      .object({
        range: z.enum(['1h', '24h', '7d']).optional(),
      })
      .parse(request.query)

    try {
      return await getTokenOhlcvNgn(params.mint, query.range ?? '24h')
    } catch (error) {
      return reply.status(502).send({
        error: 'Unable to fetch OHLCV data from CoinGecko',
        detail: error instanceof Error ? error.message : String(error),
      })
    }
  })

  app.get('/api/market/token/:mint/holders', async (request, reply) => {
    const params = z.object({ mint: z.string().min(2).max(64) }).parse(request.params)
    try {
      return await getTokenTopHoldersNgn(params.mint)
    } catch (error) {
      return reply.status(502).send({
        error: 'Unable to fetch top holders from CoinGecko',
        detail: error instanceof Error ? error.message : String(error),
      })
    }
  })

  app.get('/api/market/token/:mint/trades', async (request, reply) => {
    const params = z.object({ mint: z.string().min(2).max(64) }).parse(request.params)
    try {
      return await getTokenRecentTradesNgn(params.mint)
    } catch (error) {
      return reply.status(502).send({
        error: 'Unable to fetch pool trade tape from CoinGecko',
        detail: error instanceof Error ? error.message : String(error),
      })
    }
  })
}
