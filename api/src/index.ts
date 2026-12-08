import cors from '@fastify/cors'
import rateLimit from '@fastify/rate-limit'
import Fastify from 'fastify'
import { COINGECKO_ATTRIBUTION, env } from './config.js'
import { prisma } from './lib/prisma.js'
import { alertRoutes } from './routes/alerts.js'
import { invoiceRoutes } from './routes/invoices.js'
import { marketRoutes } from './routes/market.js'
import { savingsRoutes } from './routes/savings.js'
import { seekerRoutes } from './routes/seeker.js'
import { walletRoutes } from './routes/wallet.js'
import { startPriceWatchWorker, stopPriceWatchWorker } from './services/priceWatch.js'

const app = Fastify({
  logger: true,
  bodyLimit: 256 * 1024,
})

const origins =
  env.allowedOrigins === '*'
    ? true
    : env.allowedOrigins
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean)

await app.register(cors, { origin: origins })
await app.register(rateLimit, {
  max: 120,
  timeWindow: '1 minute',
})

app.get('/health', async () => {
  let dbOk = false
  try {
    await prisma.$queryRaw`SELECT 1`
    dbOk = true
  } catch {
    dbOk = false
  }
  return {
    status: 'ok',
    service: 'owoda-api',
    db: dbOk ? 'connected' : 'unavailable',
    coingeckoConfigured: Boolean(env.coingeckoApiKey),
    attribution: COINGECKO_ATTRIBUTION,
    timestamp: new Date().toISOString(),
  }
})

await app.register(marketRoutes)
await app.register(walletRoutes)
await app.register(seekerRoutes)
await app.register(invoiceRoutes)
await app.register(alertRoutes)
await app.register(savingsRoutes)

app.setErrorHandler((error, _request, reply) => {
  if (error instanceof Error && error.name === 'ZodError') {
    return reply.status(400).send({ error: 'Invalid request payload', details: error })
  }
  app.log.error(error)
  return reply.status(500).send({ error: 'Internal server error' })
})

const start = async () => {
  try {
    await app.listen({ port: env.port, host: '0.0.0.0' })
    startPriceWatchWorker()
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

process.on('SIGINT', async () => {
  stopPriceWatchWorker()
  await prisma.$disconnect()
  process.exit(0)
})

process.on('SIGTERM', async () => {
  stopPriceWatchWorker()
  await prisma.$disconnect()
  process.exit(0)
})

start()
