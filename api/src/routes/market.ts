import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import {
  getCoreMarketRates,
  getDiscoverSolanaMarket,
  getTokenIntelligenceAndSafety,
  getTokenOhlcvNgn,
} from '../services/coingecko.js'

export async function marketRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/market/rates', async () => {
    return await getCoreMarketRates()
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
}
