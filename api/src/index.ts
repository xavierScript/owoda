import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import cors from '@fastify/cors'
import rateLimit from '@fastify/rate-limit'
import Fastify from 'fastify'
import { COINGECKO_ATTRIBUTION, env } from './config.js'
import { prisma } from './lib/prisma.js'
import { alertRoutes } from './routes/alerts.js'
import { invoiceRoutes } from './routes/invoices.js'
import { marketRoutes } from './routes/market.js'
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

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const WEB_DIR = path.resolve(__dirname, '../../web')

async function serveWebFile(fileName: string, contentType: string, reply: { type: (t: string) => { send: (b: string) => unknown }; status: (c: number) => { send: (b: unknown) => unknown } }) {
  try {
    const content = await readFile(path.join(WEB_DIR, fileName), 'utf8')
    return reply.type(contentType).send(content)
  } catch {
    return reply.status(404).send({ error: 'Page not found' })
  }
}

app.get('/', async (_request, reply) => serveWebFile('index.html', 'text/html; charset=utf-8', reply))
app.get('/privacy', async (_request, reply) => serveWebFile('privacy.html', 'text/html; charset=utf-8', reply))
app.get('/styles.css', async (_request, reply) => serveWebFile('styles.css', 'text/css; charset=utf-8', reply))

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
