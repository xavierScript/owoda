import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { COINGECKO_ATTRIBUTION, SUPPORTED_TOKENS, type SolanaClusterMode } from '../config.js'
import { prisma } from '../lib/prisma.js'
import { getCoreMarketRates, getMainnetWalletIntelligence, getTokenQuoteNgn } from '../services/coingecko.js'
import { notifyWallet } from '../services/push.js'
import {
  getClusterRpcBalances,
  isValidSolanaAddress,
  verifyDirectTransferOnChain,
} from '../services/solana.js'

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

  // Record & verify a peer-to-peer "Send in ₦" Solana transfer
  app.post('/api/transfers/record', async (request, reply) => {
    const body = z
      .object({
        signature: z.string().min(40).max(120),
        senderAddress: z.string(),
        recipientAddress: z.string(),
        recipientSkr: z.string().max(80).nullable().optional(),
        tokenMint: z.string().min(2).max(64),
        tokenSymbol: z.string().min(1).max(16),
        tokenAmount: z.string(),
        tokenAmountRaw: z.string(),
        cluster: z.enum(['devnet', 'mainnet']).default('devnet'),
        memo: z.string().max(120).nullable().optional(),
      })
      .parse(request.body)

    if (!isValidSolanaAddress(body.senderAddress) || !isValidSolanaAddress(body.recipientAddress)) {
      return reply.status(400).send({ error: 'Invalid sender or recipient Solana address.' })
    }

    const existing = await prisma.directTransfer.findUnique({ where: { signature: body.signature } })
    if (existing) {
      return { verified: true, transfer: existing }
    }

    const isNativeSol = body.tokenMint === 'So11111111111111111111111111111111111111112'
    const check = await verifyDirectTransferOnChain({
      txSignature: body.signature,
      cluster: body.cluster as SolanaClusterMode,
      expectedRecipient: body.recipientAddress,
      expectedTokenMint: body.tokenMint,
      expectedRawAmount: BigInt(body.tokenAmountRaw),
      isNativeSol,
    })

    if (!check.verified) {
      return reply.status(400).send({
        verified: false,
        error: check.reason ?? 'On-chain transfer verification failed.',
      })
    }

    const quote = await getTokenQuoteNgn(body.tokenSymbol).catch(() => null)
    const amountNgn = quote ? Number(body.tokenAmount) * quote.priceNgn : 0

    const transfer = await prisma.directTransfer.create({
      data: {
        signature: body.signature,
        senderAddress: check.payerAddress ?? body.senderAddress,
        recipientAddress: body.recipientAddress,
        recipientSkr: body.recipientSkr ?? null,
        tokenMint: body.tokenMint,
        tokenSymbol: body.tokenSymbol,
        tokenAmount: body.tokenAmount,
        amountNgn,
        cluster: body.cluster,
        memo: body.memo ?? null,
      },
    })

    const recipientLabel = body.recipientSkr || `${body.recipientAddress.slice(0, 4)}...${body.recipientAddress.slice(-4)}`
    await Promise.all([
      notifyWallet({
        walletAddress: transfer.senderAddress,
        type: 'PAYMENT_SENT',
        title: `Sent ₦${Math.round(amountNgn).toLocaleString('en-NG')} to ${recipientLabel}`,
        body: `${transfer.tokenAmount} ${transfer.tokenSymbol} confirmed on Solana (${transfer.cluster}).`,
        data: { signature: transfer.signature },
      }),
      transfer.recipientAddress !== transfer.senderAddress
        ? notifyWallet({
            walletAddress: transfer.recipientAddress,
            type: 'PAYMENT_RECEIVED',
            title: `Received ₦${Math.round(amountNgn).toLocaleString('en-NG')}`,
            body: `${transfer.tokenAmount} ${transfer.tokenSymbol} arrived on Solana (${transfer.cluster}).`,
            data: { signature: transfer.signature },
          })
        : Promise.resolve(),
    ])

    return reply.status(201).send({ verified: true, transfer, attribution: COINGECKO_ATTRIBUTION })
  })

  // Unified Naira Activity Feed: Owoda Invoice Receipts + Direct P2P Transfers + CoinGecko Onchain Activity
  app.get('/api/wallet/:address/activity', async (request, reply) => {
    const { address } = z.object({ address: z.string() }).parse(request.params)
    const { previewDemo } = z.object({ previewDemo: z.enum(['true', 'false']).optional() }).parse(request.query)

    const target = previewDemo === 'true' ? DEMO_MAINNET_ADDRESS : address
    if (!isValidSolanaAddress(target)) {
      return reply.status(400).send({ error: 'Invalid Solana wallet address.' })
    }

    const [payments, directTransfers, mainnetIntel] = await Promise.all([
      prisma.payment.findMany({
        where: { OR: [{ payerAddress: target }, { recipientAddress: target }] },
        orderBy: { verifiedAt: 'desc' },
        take: 25,
        include: { invoice: true },
      }),
      prisma.directTransfer.findMany({
        where: { OR: [{ senderAddress: target }, { recipientAddress: target }] },
        orderBy: { verifiedAt: 'desc' },
        take: 25,
      }),
      getMainnetWalletIntelligence(target).catch(() => null),
    ])

    type ActivityEntry = {
      id: string
      kind: 'INVOICE_SENT' | 'INVOICE_RECEIVED' | 'TRANSFER_SENT' | 'TRANSFER_RECEIVED' | 'ONCHAIN_TRANSFER'
      title: string
      subtitle: string
      tokenAmount: string
      tokenSymbol: string
      amountNgn: number
      direction: 'in' | 'out'
      signature: string
      cluster: string
      timestamp: string
    }

    const entries: ActivityEntry[] = []

    for (const p of payments) {
      const isIn = p.recipientAddress === target
      entries.push({
        id: `pay_${p.id}`,
        kind: isIn ? 'INVOICE_RECEIVED' : 'INVOICE_SENT',
        title: isIn ? `POS Sale · ${p.invoice.merchantName}` : `Paid ${p.invoice.merchantName}`,
        subtitle: p.invoice.memo || `Solana ${p.cluster} invoice`,
        tokenAmount: p.tokenAmount,
        tokenSymbol: p.tokenSymbol,
        amountNgn: p.amountNgnAtReceipt,
        direction: isIn ? 'in' : 'out',
        signature: p.signature,
        cluster: p.cluster,
        timestamp: p.verifiedAt.toISOString(),
      })
    }

    for (const t of directTransfers) {
      const isIn = t.recipientAddress === target && t.senderAddress !== target
      const peer = isIn
        ? `${t.senderAddress.slice(0, 4)}...${t.senderAddress.slice(-4)}`
        : t.recipientSkr || `${t.recipientAddress.slice(0, 4)}...${t.recipientAddress.slice(-4)}`
      entries.push({
        id: `tx_${t.id}`,
        kind: isIn ? 'TRANSFER_RECEIVED' : 'TRANSFER_SENT',
        title: isIn ? `Received from ${peer}` : `Sent to ${peer}`,
        subtitle: t.memo || `Direct transfer · Solana ${t.cluster}`,
        tokenAmount: t.tokenAmount,
        tokenSymbol: t.tokenSymbol,
        amountNgn: t.amountNgn,
        direction: isIn ? 'in' : 'out',
        signature: t.signature,
        cluster: t.cluster,
        timestamp: t.verifiedAt.toISOString(),
      })
    }

    const coreRates = await getCoreMarketRates()
    const usdToNgn = mainnetIntel?.usdToNgn ?? coreRates.usdToNgn
    const rateBySymbol = new Map(coreRates.tokens.map((t) => [t.symbol.toUpperCase(), t.priceNgn]))
    const holdingPriceBySymbol = new Map(
      (mainnetIntel?.holdings ?? []).map((h) => [h.symbol.toUpperCase(), h.priceNgn]),
    )

    for (const cgTx of mainnetIntel?.recentTransfers ?? []) {
      const txObj = cgTx as Record<string, unknown>
      const sig = String(txObj.tx_hash ?? txObj.transaction_hash ?? txObj.id ?? '')
      if (entries.some((e) => e.signature === sig)) continue
      const dir = String(txObj.direction ?? txObj.transfer_type ?? '').toLowerCase()
      const isIn = dir.includes('in') || dir.includes('receive')
      const symbol = String(txObj.token_symbol ?? txObj.symbol ?? 'SPL').toUpperCase()
      const amount = String(txObj.amount ?? txObj.token_amount ?? '0')
      const amountNum = Math.abs(Number(amount))
      const valUsd = Number(txObj.value_usd ?? txObj.usd_value ?? txObj.total_value_usd ?? 0)
      const fallbackPriceNgn =
        rateBySymbol.get(symbol) ??
        holdingPriceBySymbol.get(symbol) ??
        (symbol === 'USDC' || symbol === 'USDT' ? usdToNgn : 0)
      const computedNgn =
        valUsd > 0 ? valUsd * usdToNgn : Number.isFinite(amountNum) ? amountNum * fallbackPriceNgn : 0
      const ts = String(txObj.timestamp ?? txObj.block_timestamp ?? new Date().toISOString())
      entries.push({
        id: `cg_${sig || Math.random()}`,
        kind: 'ONCHAIN_TRANSFER',
        title: isIn ? `Received ${symbol}` : `Sent ${symbol}`,
        subtitle: 'Solana mainnet · CoinGecko wallet feed',
        tokenAmount: amount,
        tokenSymbol: symbol,
        amountNgn: computedNgn,
        direction: isIn ? 'in' : 'out',
        signature: sig,
        cluster: 'mainnet',
        timestamp: ts,
      })
    }

    entries.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

    return {
      walletAddress: target,
      isDemoPreview: previewDemo === 'true',
      entries: entries.slice(0, 40),
      observedAt: new Date().toISOString(),
      attribution: COINGECKO_ATTRIBUTION,
    }
  })
}
