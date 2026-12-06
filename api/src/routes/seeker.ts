import crypto from 'node:crypto'
import type { FastifyInstance } from 'fastify'
import { address as asAddress, getBase58Encoder } from '@solana/kit'
import { getPrimarySkrDomain, getSkrDomains, normalizeSkrName, resolveSkrDomain } from '@solana-mobile/skr-domain'
import { getSeekerGenesisTokens } from '@solana-mobile/skr-genesis-token'
import { verifySignIn } from '@solana/wallet-standard-util'
import { z } from 'zod'
import { env } from '../config.js'
import { cache } from '../lib/cache.js'
import { prisma } from '../lib/prisma.js'
import { isValidSolanaAddress, mainnetRpc } from '../services/solana.js'

export async function seekerRoutes(app: FastifyInstance): Promise<void> {
  // Step 1 of SGT Verification: Server issues the complete SIWS payload (single-use, 5-min TTL, mainnet pinned)
  app.post('/api/seeker/siws/nonce', async () => {
    const issuedAt = new Date()
    const expiresAt = new Date(issuedAt.getTime() + 300_000)
    const nonce = crypto.randomBytes(16).toString('hex')

    const payload = {
      chainId: 'solana:mainnet' as const,
      domain: env.siwsDomain,
      expirationTime: expiresAt.toISOString(),
      issuedAt: issuedAt.toISOString(),
      nonce,
      statement: 'Sign in to Owoda to verify wallet ownership & Seeker Genesis Token (SGT)',
      uri: env.siwsUri,
      version: '1' as const,
    }

    await prisma.siwsNonce.create({
      data: {
        nonce,
        payload,
        expiresAt,
      },
    })

    return payload
  })

  // Step 2 of SGT Verification: Verify SIWS Ed25519 signature + inspect mainnet Token-2022 SGT mints
  app.post('/api/seeker/siws/verify', async (request, reply) => {
    const body = z
      .object({
        address: z.string(),
        nonce: z.string().min(16),
        signature: z.array(z.number().int().min(0).max(255)).length(64),
        signedMessage: z.array(z.number().int().min(0).max(255)).min(1),
      })
      .parse(request.body)

    if (!isValidSolanaAddress(body.address)) {
      return reply.status(400).send({ error: 'Malformed Solana address.' })
    }

    const stored = await prisma.siwsNonce.findUnique({ where: { nonce: body.nonce } })
    if (!stored) {
      return reply.status(400).send({ error: 'Unknown or already-consumed SIWS nonce.' })
    }

    // Consume immediately so nonce cannot be replayed
    await prisma.siwsNonce.delete({ where: { nonce: body.nonce } }).catch(() => undefined)

    if (Date.now() > stored.expiresAt.getTime()) {
      return reply.status(400).send({ error: 'SIWS payload has expired. Please try again.' })
    }

    const issued = stored.payload as {
      chainId: string
      domain: string
      expirationTime: string
      issuedAt: string
      nonce: string
      statement: string
      uri: string
      version: string
    }

    // Derive verifying key strictly from address, never from client body
    const publicKey = getBase58Encoder().encode(body.address)
    if (publicKey.length !== 32) {
      return reply.status(400).send({ error: 'Malformed verifying key.' })
    }

    const validSignature = verifySignIn(
      { ...issued, address: body.address },
      {
        account: {
          address: body.address,
          chains: [],
          features: [],
          publicKey: new Uint8Array(publicKey),
        },
        signature: new Uint8Array(body.signature),
        signedMessage: new Uint8Array(body.signedMessage),
      },
    )

    if (!validSignature) {
      return reply.status(401).send({ error: 'Invalid Sign-in-with-Solana signature.' })
    }

    let sgtMints: string[] = []
    try {
      const tokens = await getSeekerGenesisTokens(mainnetRpc, asAddress(body.address))
      sgtMints = tokens.map((t) => String(t.mint))
    } catch (error) {
      return reply.status(503).send({
        error: 'Mainnet RPC unavailable while checking Seeker Genesis Token.',
        detail: error instanceof Error ? error.message : String(error),
      })
    }

    const sgtVerified = sgtMints.length > 0

    const profile = await prisma.walletProfile.upsert({
      where: { address: body.address },
      update: {
        sgtVerified,
        sgtMints,
      },
      create: {
        address: body.address,
        sgtVerified,
        sgtMints,
      },
    })

    return {
      verifiedWallet: true,
      sgtVerified,
      sgtMints,
      badge: sgtVerified ? 'Verified Seeker Owner' : 'Standard Android Wallet',
      profile,
    }
  })

  // Forward .skr lookup (NEVER cached on positive results so payments never route to a stale owner)
  app.post('/api/seeker/resolve-domain', async (request, reply) => {
    const body = z.object({ domain: z.string().min(1).max(100) }).parse(request.body)

    let normalized: string
    try {
      normalized = normalizeSkrName(body.domain)
    } catch (error) {
      return reply.status(400).send({
        error: error instanceof Error ? error.message : 'Invalid .skr domain name.',
      })
    }

    try {
      const resolved = await resolveSkrDomain(mainnetRpc, normalized)
      if (!resolved) {
        return reply.status(404).send({ error: `${normalized} is not registered or has expired.` })
      }
      return {
        domain: normalized,
        address: String(resolved.owner),
        expiresAt: resolved.expiresAt ?? null,
      }
    } catch (error) {
      return reply.status(503).send({
        error: 'Solana mainnet RPC failed during .skr domain resolution.',
        detail: error instanceof Error ? error.message : String(error),
      })
    }
  })

  // Reverse .skr lookup (cached 30m, prefers primary domain)
  app.post('/api/seeker/resolve-address', async (request, reply) => {
    const body = z.object({ address: z.string() }).parse(request.body)
    if (!isValidSolanaAddress(body.address)) {
      return reply.status(400).send({ error: 'Invalid Solana wallet address.' })
    }

    const cacheKey = `skr:reverse:${body.address}`
    const cached = cache.get<{ domain: string | null; isPrimary: boolean }>(cacheKey)
    if (cached !== undefined) {
      if (!cached.domain) {
        return reply.status(404).send({ domain: null, isPrimary: false })
      }
      return cached
    }

    try {
      const wallet = asAddress(body.address)
      const primary = await getPrimarySkrDomain(mainnetRpc, wallet)
      if (primary) {
        const result = { domain: primary, isPrimary: true }
        cache.set(cacheKey, result, 30 * 60_000)
        await prisma.walletProfile
          .upsert({
            where: { address: body.address },
            update: { skrDomain: primary },
            create: { address: body.address, skrDomain: primary },
          })
          .catch(() => undefined)
        return result
      }

      const owned = await getSkrDomains(mainnetRpc, wallet).catch(() => [])
      const fallback = owned[0] ?? null
      const result = { domain: fallback, isPrimary: false }
      cache.set(cacheKey, result, 30 * 60_000)

      if (!fallback) {
        return reply.status(404).send({ domain: null, isPrimary: false })
      }
      return result
    } catch (error) {
      return reply.status(503).send({
        error: 'Solana mainnet RPC failed during reverse .skr lookup.',
        detail: error instanceof Error ? error.message : String(error),
      })
    }
  })
}
