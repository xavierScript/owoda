import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import {
  COINGECKO_ATTRIBUTION,
  OWODA_POS_FEE_BPS,
  OWODA_POS_FEE_CAP_NGN,
  env,
  findTokenByMintOrSymbol,
  type SolanaClusterMode,
} from '../config.js'
import { prisma } from '../lib/prisma.js'
import {
  getCoreMarketRates,
  getTokenIntelligenceAndSafety,
  getTokenQuoteNgn,
} from '../services/coingecko.js'
import { notifyWallet } from '../services/push.js'
import {
  buildSolanaPayUrl,
  findReferenceSignatureOnChain,
  generatePaymentReference,
  isValidSolanaAddress,
  verifyInvoicePaymentOnChain,
} from '../services/solana.js'

function toRawAmount(amount: number, decimals: number): { formatted: string; raw: string } {
  const factor = Math.pow(10, decimals)
  const rawBig = BigInt(Math.max(1, Math.round(amount * factor)))
  const precision = Math.min(decimals, 6)
  const formatted = (Number(rawBig) / factor).toFixed(precision).replace(/\.?0+$/, '')
  return { formatted, raw: rawBig.toString() }
}

function formatRawUnits(raw: bigint, decimals: number): string {
  if (raw <= 0n) return '0'
  const factor = Math.pow(10, decimals)
  const precision = Math.min(decimals, 6)
  return (Number(raw) / factor).toFixed(precision).replace(/\.?0+$/, '')
}

function computePosFeeBreakdown(params: {
  amountNgn: number
  tokenAmountRaw: string
  tokenDecimals: number
  isNativeSol: boolean
  merchantAddress: string
  sgtVerified: boolean
}) {
  const totalRaw = BigInt(params.tokenAmountRaw)
  const treasuryAddress = env.owodaTreasuryAddress
  const isSelfTreasury = params.merchantAddress === treasuryAddress

  if (params.sgtVerified || isSelfTreasury) {
    return {
      bps: 0,
      capNgn: OWODA_POS_FEE_CAP_NGN,
      feeNgn: 0,
      merchantNetNgn: params.amountNgn,
      feeRaw: '0',
      merchantNetRaw: totalRaw.toString(),
      feeTokenAmount: '0',
      treasuryAddress,
      waivedReason: params.sgtVerified ? 'Verified Seeker SGT Merchant (0% fee)' : null,
    }
  }

  const uncappedFeeNgn = (params.amountNgn * OWODA_POS_FEE_BPS) / 10_000
  const feeNgn = Math.min(uncappedFeeNgn, OWODA_POS_FEE_CAP_NGN)
  const feeRatio = params.amountNgn > 0 ? feeNgn / params.amountNgn : 0
  let feeRaw = BigInt(Math.floor(Number(totalRaw) * feeRatio))

  // Avoid sub-dust native SOL transfers that could fail rent/minimum checks on empty accounts
  const minRaw = params.isNativeSol ? 5_000n : 1n
  if (feeRaw < minRaw || feeRaw >= totalRaw) {
    feeRaw = 0n
  }

  const merchantNetRaw = totalRaw - feeRaw
  const effectiveFeeNgn = feeRaw > 0n ? feeNgn : 0

  return {
    bps: OWODA_POS_FEE_BPS,
    capNgn: OWODA_POS_FEE_CAP_NGN,
    feeNgn: effectiveFeeNgn,
    merchantNetNgn: Math.max(0, params.amountNgn - effectiveFeeNgn),
    feeRaw: feeRaw.toString(),
    merchantNetRaw: merchantNetRaw.toString(),
    feeTokenAmount: formatRawUnits(feeRaw, params.tokenDecimals),
    treasuryAddress,
    waivedReason: null,
  }
}

export async function invoiceRoutes(app: FastifyInstance): Promise<void> {
  // Merchant creates a Naira-denominated Solana Pay invoice
  app.post('/api/invoices', async (request, reply) => {
    const body = z
      .object({
        merchantAddress: z.string(),
        merchantName: z.string().trim().min(1).max(80).optional(),
        amountNgn: z.number().positive().max(100_000_000),
        tokenSymbolOrMint: z.string().min(2).max(64).default('SOL'),
        cluster: z.enum(['devnet', 'mainnet']).default('devnet'),
        memo: z.string().trim().max(120).optional(),
        expiresInMinutes: z.number().int().min(5).max(120).default(15),
      })
      .parse(request.body)

    if (!isValidSolanaAddress(body.merchantAddress)) {
      return reply.status(400).send({ error: 'Invalid merchant Solana address.' })
    }

    const known = findTokenByMintOrSymbol(body.tokenSymbolOrMint)
    const quote = await getTokenQuoteNgn(body.tokenSymbolOrMint)

    if (!quote.priceNgn || quote.priceNgn <= 0) {
      return reply.status(502).send({ error: 'Unable to fetch live CoinGecko NGN price for selected token.' })
    }

    const cluster: SolanaClusterMode = body.cluster
    const activeMint =
      cluster === 'devnet'
        ? (known?.devnetMint ?? (known?.isNative ? known.mainnetMint : null))
        : (known?.mainnetMint ?? quote.mint)

    if (!activeMint) {
      return reply.status(400).send({
        error: `${quote.symbol} does not have a Devnet mint configured. Switch to SOL or USDC on Devnet, or switch cluster to Mainnet.`,
      })
    }

    const tokenQty = body.amountNgn / quote.priceNgn
    const { formatted, raw } = toRawAmount(tokenQty, quote.decimals)
    const reference = generatePaymentReference()

    const profile = await prisma.walletProfile.findUnique({ where: { address: body.merchantAddress } })
    const merchantName = body.merchantName || profile?.businessName || `Owoda Merchant ${body.merchantAddress.slice(0, 4)}`
    const expiresAt = new Date(Date.now() + body.expiresInMinutes * 60_000)

    const invoice = await prisma.invoice.create({
      data: {
        reference,
        merchantAddress: body.merchantAddress,
        merchantName,
        amountNgn: body.amountNgn,
        tokenMint: activeMint,
        tokenSymbol: quote.symbol,
        tokenDecimals: quote.decimals,
        tokenAmount: formatted,
        tokenAmountRaw: raw,
        quotePriceNgn: quote.priceNgn,
        quotePriceUsd: quote.priceUsd,
        usdToNgnRate: quote.usdToNgn,
        cluster,
        memo: body.memo ?? `Owoda ₦${Math.round(body.amountNgn).toLocaleString('en-NG')}`,
        expiresAt,
      },
    })

    const isNativeSol = activeMint === 'So11111111111111111111111111111111111111112'
    const solanaPayUrl = buildSolanaPayUrl({
      recipient: invoice.merchantAddress,
      amount: invoice.tokenAmount,
      splToken: isNativeSol ? null : invoice.tokenMint,
      reference: invoice.reference,
      label: invoice.merchantName,
      message: `Owoda Invoice ₦${Math.round(invoice.amountNgn).toLocaleString('en-NG')}`,
      memo: `owoda:${invoice.id}`,
    })

    // Compact Owoda QR payload that embeds both the invoice ID and standard Solana Pay URI
    const qrPayload = JSON.stringify({
      app: 'owoda',
      v: 1,
      invoiceId: invoice.id,
      solanaPayUrl,
    })

    return reply.status(201).send({
      invoice,
      solanaPayUrl,
      qrPayload,
      attribution: COINGECKO_ATTRIBUTION,
    })
  })

  // Lookup invoice + live CoinGecko Token Safety Guard + live NGN drift check
  app.get('/api/invoices/:id', async (request, reply) => {
    const { id } = z.object({ id: z.string() }).parse(request.params)
    let invoice = await prisma.invoice.findUnique({
      where: { id },
      include: { payment: true },
    })

    if (!invoice) {
      return reply.status(404).send({ error: 'Invoice not found.' })
    }

    let status = invoice.status

    // True Solana Pay reference auto-discovery: if buyer's wallet broadcast on-chain
    // (even if buyer's phone lost 4G before calling /verify), settle automatically on the server!
    if (status === 'PENDING' && !invoice.payment) {
      const refSig = await findReferenceSignatureOnChain(
        invoice.reference,
        invoice.cluster as SolanaClusterMode,
      )
      if (refSig) {
        const alreadyClaimed = await prisma.payment.findUnique({ where: { signature: refSig } })
        if (!alreadyClaimed) {
          const isNativeSolCheck = invoice.tokenMint === 'So11111111111111111111111111111111111111112'
          const mProfile = await prisma.walletProfile.findUnique({
            where: { address: invoice.merchantAddress },
          })
          const feeInfo = computePosFeeBreakdown({
            amountNgn: invoice.amountNgn,
            tokenAmountRaw: invoice.tokenAmountRaw,
            tokenDecimals: invoice.tokenDecimals,
            isNativeSol: isNativeSolCheck,
            merchantAddress: invoice.merchantAddress,
            sgtVerified: Boolean(mProfile?.sgtVerified),
          })
          const check = await verifyInvoicePaymentOnChain({
            txSignature: refSig,
            cluster: invoice.cluster as SolanaClusterMode,
            expectedRecipient: invoice.merchantAddress,
            expectedTokenMint: invoice.tokenMint,
            expectedRawAmount: BigInt(feeInfo.merchantNetRaw),
            expectedReference: invoice.reference,
            isNativeSol: isNativeSolCheck,
          }).catch(() => ({ verified: false as const, payerAddress: undefined }))

          if (check.verified) {
            const liveQuote = await getTokenQuoteNgn(invoice.tokenSymbol).catch(() => null)
            const amountNgnAtReceipt = liveQuote
              ? Number(invoice.tokenAmount) * liveQuote.priceNgn
              : invoice.amountNgn
            const confirmedPayer = check.payerAddress ?? 'unknown'
            try {
              const [updatedInv, createdPay] = await prisma.$transaction([
                prisma.invoice.update({
                  where: { id: invoice.id },
                  data: { status: 'PAID', paidAt: new Date() },
                }),
                prisma.payment.create({
                  data: {
                    invoiceId: invoice.id,
                    signature: refSig,
                    payerAddress: confirmedPayer,
                    recipientAddress: invoice.merchantAddress,
                    tokenMint: invoice.tokenMint,
                    tokenSymbol: invoice.tokenSymbol,
                    tokenAmount: invoice.tokenAmount,
                    amountNgnAtQuote: invoice.amountNgn,
                    amountNgnAtReceipt,
                    cluster: invoice.cluster,
                  },
                }),
              ])
              invoice = { ...updatedInv, payment: createdPay }
              status = 'PAID'
              void notifyWallet({
                walletAddress: invoice.merchantAddress,
                type: 'PAYMENT_RECEIVED',
                title: `Payment Received: ₦${Math.round(amountNgnAtReceipt).toLocaleString('en-NG')}`,
                body: `Verified ${invoice.tokenAmount} ${invoice.tokenSymbol} on Solana (${invoice.cluster}).`,
                data: { invoiceId: invoice.id, signature: refSig },
              }).catch(() => undefined)
            } catch {
              // Concurrent settlement succeeded; re-read fresh row
              const fresh = await prisma.invoice.findUnique({
                where: { id: invoice.id },
                include: { payment: true },
              })
              if (fresh) {
                invoice = fresh
                status = fresh.status
              }
            }
          }
        }
      }
    }

    if (status === 'PENDING' && Date.now() > invoice.expiresAt.getTime()) {
      status = 'EXPIRED'
      await prisma.invoice.update({ where: { id: invoice.id }, data: { status: 'EXPIRED' } })
    }

    const known = findTokenByMintOrSymbol(invoice.tokenSymbol) ?? findTokenByMintOrSymbol(invoice.tokenMint)
    const intelMint = known?.mainnetMint ?? invoice.tokenMint
    const [tokenIntel, merchantProfile] = await Promise.all([
      getTokenIntelligenceAndSafety(intelMint).catch(() => null),
      prisma.walletProfile.findUnique({ where: { address: invoice.merchantAddress } }),
    ])

    const liveNgnEquivalent = tokenIntel
      ? Number(invoice.tokenAmount) * tokenIntel.priceNgn
      : invoice.amountNgn
    const isNativeSol = invoice.tokenMint === 'So11111111111111111111111111111111111111112'
    const platformFee = computePosFeeBreakdown({
      amountNgn: invoice.amountNgn,
      tokenAmountRaw: invoice.tokenAmountRaw,
      tokenDecimals: invoice.tokenDecimals,
      isNativeSol,
      merchantAddress: invoice.merchantAddress,
      sgtVerified: Boolean(merchantProfile?.sgtVerified),
    })

    return {
      invoice: { ...invoice, status },
      isNativeSol,
      platformFee,
      merchantProfile: merchantProfile
        ? {
            sgtVerified: merchantProfile.sgtVerified,
            skrDomain: merchantProfile.skrDomain,
            businessCategory: merchantProfile.businessCategory,
          }
        : null,
      liveNgnEquivalent,
      quoteDriftPct:
        invoice.amountNgn > 0 ? ((liveNgnEquivalent - invoice.amountNgn) / invoice.amountNgn) * 100 : 0,
      tokenSafety: tokenIntel?.safety ?? null,
      tokenMarket: tokenIntel
        ? {
            priceNgn: tokenIntel.priceNgn,
            priceUsd: tokenIntel.priceUsd,
            change24hPct: tokenIntel.change24hPct,
            liquidityNgn: tokenIntel.liquidityNgn,
            gtVerified: tokenIntel.security.gtVerified,
            gtScore: tokenIntel.security.gtScore,
          }
        : null,
      attribution: COINGECKO_ATTRIBUTION,
    }
  })

  // Verify submitted Solana transaction signature on-chain and mark invoice PAID
  app.post('/api/invoices/:id/verify', async (request, reply) => {
    const { id } = z.object({ id: z.string() }).parse(request.params)
    const { signature, payerAddress } = z
      .object({
        signature: z.string().min(40).max(120),
        payerAddress: z.string().optional(),
      })
      .parse(request.body)

    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: { payment: true },
    })

    if (!invoice) {
      return reply.status(404).send({ error: 'Invoice not found.' })
    }

    if (invoice.status === 'PAID' && invoice.payment) {
      return { verified: true, invoice, payment: invoice.payment }
    }

    if (Date.now() > invoice.expiresAt.getTime()) {
      await prisma.invoice.update({ where: { id: invoice.id }, data: { status: 'EXPIRED' } })
      return reply.status(400).send({ error: 'Invoice has expired. Ask the merchant to generate a fresh QR.' })
    }

    // Prevent replay across invoices
    const existingSig = await prisma.payment.findUnique({ where: { signature } })
    if (existingSig) {
      return reply.status(409).send({ error: 'Transaction signature has already been claimed by another invoice.' })
    }

    const isNativeSol = invoice.tokenMint === 'So11111111111111111111111111111111111111112'
    const merchantProfile = await prisma.walletProfile.findUnique({
      where: { address: invoice.merchantAddress },
    })
    const feeBreakdown = computePosFeeBreakdown({
      amountNgn: invoice.amountNgn,
      tokenAmountRaw: invoice.tokenAmountRaw,
      tokenDecimals: invoice.tokenDecimals,
      isNativeSol,
      merchantAddress: invoice.merchantAddress,
      sgtVerified: Boolean(merchantProfile?.sgtVerified),
    })
    const check = await verifyInvoicePaymentOnChain({
      txSignature: signature,
      cluster: invoice.cluster as SolanaClusterMode,
      expectedRecipient: invoice.merchantAddress,
      expectedTokenMint: invoice.tokenMint,
      expectedRawAmount: BigInt(feeBreakdown.merchantNetRaw),
      expectedReference: invoice.reference,
      isNativeSol,
    })

    if (!check.verified) {
      return reply.status(400).send({
        verified: false,
        error: check.reason ?? 'On-chain transaction verification failed.',
      })
    }

    const liveQuote = await getTokenQuoteNgn(invoice.tokenSymbol).catch(() => null)
    const amountNgnAtReceipt = liveQuote
      ? Number(invoice.tokenAmount) * liveQuote.priceNgn
      : invoice.amountNgn

    const confirmedPayer = check.payerAddress ?? payerAddress ?? 'unknown'

    const [updatedInvoice, payment] = await prisma.$transaction([
      prisma.invoice.update({
        where: { id: invoice.id },
        data: { status: 'PAID', paidAt: new Date() },
      }),
      prisma.payment.create({
        data: {
          invoiceId: invoice.id,
          signature,
          payerAddress: confirmedPayer,
          recipientAddress: invoice.merchantAddress,
          tokenMint: invoice.tokenMint,
          tokenSymbol: invoice.tokenSymbol,
          tokenAmount: invoice.tokenAmount,
          amountNgnAtQuote: invoice.amountNgn,
          amountNgnAtReceipt,
          cluster: invoice.cluster,
        },
      }),
    ])

    // Fire real push notifications to both merchant & buyer
    await Promise.all([
      notifyWallet({
        walletAddress: invoice.merchantAddress,
        type: 'PAYMENT_RECEIVED',
        title: `Payment Received: ₦${Math.round(amountNgnAtReceipt).toLocaleString('en-NG')}`,
        body: `Verified ${invoice.tokenAmount} ${invoice.tokenSymbol} on Solana (${invoice.cluster}).`,
        data: { invoiceId: invoice.id, signature },
      }),
      confirmedPayer !== 'unknown'
        ? notifyWallet({
            walletAddress: confirmedPayer,
            type: 'PAYMENT_SENT',
            title: `Paid ${invoice.merchantName}`,
            body: `₦${Math.round(amountNgnAtReceipt).toLocaleString('en-NG')} (${invoice.tokenAmount} ${invoice.tokenSymbol}) confirmed on Solana.`,
            data: { invoiceId: invoice.id, signature },
          })
        : Promise.resolve(),
    ])

    return {
      verified: true,
      invoice: updatedInvoice,
      payment,
      attribution: COINGECKO_ATTRIBUTION,
    }
  })

  // Merchant Insights & NGN Accounting Dashboard
  app.get('/api/merchant/:address/insights', async (request, reply) => {
    const { address } = z.object({ address: z.string() }).parse(request.params)
    if (!isValidSolanaAddress(address)) {
      return reply.status(400).send({ error: 'Invalid merchant Solana address.' })
    }

    const [rawInvoices, rates, merchantProfile] = await Promise.all([
      prisma.invoice.findMany({
        where: { merchantAddress: address, status: { not: 'CANCELLED' } },
        orderBy: { createdAt: 'desc' },
        take: 50,
        include: { payment: true },
      }),
      getCoreMarketRates(),
      prisma.walletProfile.findUnique({ where: { address } }),
    ])

    const sgtWaived = Boolean(merchantProfile?.sgtVerified)
    const now = Date.now()

    // Auto-settle up to 5 recent PENDING invoices that already landed on Solana via reference key
    const recentPending = rawInvoices
      .filter((inv) => inv.status === 'PENDING' && !inv.payment && now - inv.createdAt.getTime() < 6 * 60 * 60_000)
      .slice(0, 5)

    for (const inv of recentPending) {
      const refSig = await findReferenceSignatureOnChain(inv.reference, inv.cluster as SolanaClusterMode)
      if (!refSig) continue
      const alreadyClaimed = await prisma.payment.findUnique({ where: { signature: refSig } })
      if (alreadyClaimed) continue
      const isNativeSol = inv.tokenMint === 'So11111111111111111111111111111111111111112'
      const feeInfo = computePosFeeBreakdown({
        amountNgn: inv.amountNgn,
        tokenAmountRaw: inv.tokenAmountRaw,
        tokenDecimals: inv.tokenDecimals,
        isNativeSol,
        merchantAddress: inv.merchantAddress,
        sgtVerified: sgtWaived,
      })
      const check = await verifyInvoicePaymentOnChain({
        txSignature: refSig,
        cluster: inv.cluster as SolanaClusterMode,
        expectedRecipient: inv.merchantAddress,
        expectedTokenMint: inv.tokenMint,
        expectedRawAmount: BigInt(feeInfo.merchantNetRaw),
        expectedReference: inv.reference,
        isNativeSol,
      }).catch(() => ({ verified: false as const, payerAddress: undefined }))
      if (!check.verified) continue

      const liveRate = rates.tokens.find((t) => t.symbol === inv.tokenSymbol)
      const amountNgnAtReceipt = liveRate ? Number(inv.tokenAmount) * liveRate.priceNgn : inv.amountNgn
      try {
        const [updatedInv, createdPay] = await prisma.$transaction([
          prisma.invoice.update({
            where: { id: inv.id },
            data: { status: 'PAID', paidAt: new Date() },
          }),
          prisma.payment.create({
            data: {
              invoiceId: inv.id,
              signature: refSig,
              payerAddress: check.payerAddress ?? 'unknown',
              recipientAddress: inv.merchantAddress,
              tokenMint: inv.tokenMint,
              tokenSymbol: inv.tokenSymbol,
              tokenAmount: inv.tokenAmount,
              amountNgnAtQuote: inv.amountNgn,
              amountNgnAtReceipt,
              cluster: inv.cluster,
            },
          }),
        ])
        inv.status = updatedInv.status
        inv.paidAt = updatedInv.paidAt
        inv.payment = createdPay
      } catch {
        // Ignore concurrent settlement race
      }
    }

    // Lazily expire stale PENDING invoices so Recent Invoices reflects accurate status
    const expiredIds: string[] = []
    const invoices = rawInvoices.map((inv) => {
      if (inv.status === 'PENDING' && now > inv.expiresAt.getTime()) {
        expiredIds.push(inv.id)
        return { ...inv, status: 'EXPIRED' as const }
      }
      return inv
    })
    if (expiredIds.length > 0) {
      void prisma.invoice
        .updateMany({ where: { id: { in: expiredIds } }, data: { status: 'EXPIRED' } })
        .catch(() => undefined)
    }

    let estimatedFeesNgn = 0
    const oneDayAgo = now - 24 * 60 * 60_000
    const sevenDaysAgo = now - 7 * 24 * 60 * 60_000

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const dailyBuckets = new Map<string, { date: string; label: string; revenueNgn: number; paidCount: number }>()
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(now - offset * 24 * 60 * 60_000)
      const dateKey = d.toISOString().slice(0, 10)
      dailyBuckets.set(dateKey, {
        date: dateKey,
        label: dayNames[d.getUTCDay()],
        revenueNgn: 0,
        paidCount: 0,
      })
    }

    let revenueTodayNgn = 0
    let revenue7dNgn = 0
    let totalRevenueAtReceiptNgn = 0
    let currentValueOfReceivedCryptoNgn = 0
    let paidCount = 0
    let pendingCount = 0
    const assetCounts: Record<string, { symbol: string; count: number; totalNgn: number; totalQty: number }> = {}

    for (const inv of invoices) {
      if (inv.status === 'PENDING' && now <= inv.expiresAt.getTime()) {
        pendingCount += 1
      }
      if (inv.status === 'PAID' && inv.payment) {
        paidCount += 1
        const receiptNgn = inv.payment.amountNgnAtReceipt
        totalRevenueAtReceiptNgn += receiptNgn
        if (!sgtWaived) {
          estimatedFeesNgn += Math.min((receiptNgn * OWODA_POS_FEE_BPS) / 10_000, OWODA_POS_FEE_CAP_NGN)
        }
        const paidTs = inv.payment.verifiedAt.getTime()
        if (paidTs >= oneDayAgo) revenueTodayNgn += receiptNgn
        if (paidTs >= sevenDaysAgo) revenue7dNgn += receiptNgn

        const paidDateKey = inv.payment.verifiedAt.toISOString().slice(0, 10)
        const bucket = dailyBuckets.get(paidDateKey)
        if (bucket) {
          bucket.revenueNgn += receiptNgn
          bucket.paidCount += 1
        }

        const liveToken = rates.tokens.find((t) => t.symbol === inv.tokenSymbol)
        const qty = Number(inv.tokenAmount)
        const liveValNgn = liveToken ? qty * liveToken.priceNgn : receiptNgn
        currentValueOfReceivedCryptoNgn += liveValNgn

        if (!assetCounts[inv.tokenSymbol]) {
          assetCounts[inv.tokenSymbol] = { symbol: inv.tokenSymbol, count: 0, totalNgn: 0, totalQty: 0 }
        }
        assetCounts[inv.tokenSymbol].count += 1
        assetCounts[inv.tokenSymbol].totalNgn += receiptNgn
        assetCounts[inv.tokenSymbol].totalQty += qty
      }
    }

    const holdingValueDeltaNgn = currentValueOfReceivedCryptoNgn - totalRevenueAtReceiptNgn
    const averageOrderNgn = paidCount > 0 ? totalRevenueAtReceiptNgn / paidCount : 0
    const conversionRatePct = invoices.length > 0 ? Math.round((paidCount / invoices.length) * 100) : 0

    return {
      merchantAddress: address,
      summary: {
        revenueTodayNgn,
        revenue7dNgn,
        totalRevenueAtReceiptNgn,
        estimatedFeesNgn,
        netRevenueAtReceiptNgn: Math.max(0, totalRevenueAtReceiptNgn - estimatedFeesNgn),
        currentValueOfReceivedCryptoNgn,
        holdingValueDeltaNgn,
        paidCount,
        pendingCount,
        totalInvoices: invoices.length,
        averageOrderNgn,
        conversionRatePct,
      },
      feeSchedule: {
        bps: sgtWaived ? 0 : OWODA_POS_FEE_BPS,
        capNgn: OWODA_POS_FEE_CAP_NGN,
        sgtWaived,
      },
      daily7d: Array.from(dailyBuckets.values()),
      assetBreakdown: Object.values(assetCounts).sort((a, b) => b.totalNgn - a.totalNgn),
      recentInvoices: invoices.slice(0, 20),
      observedAt: rates.observedAt,
      attribution: COINGECKO_ATTRIBUTION,
    }
  })

  // Clear all unpaid PENDING invoices for a merchant (marks them CANCELLED; never touches PAID invoices)
  app.post('/api/merchant/:address/invoices/clear-pending', async (request, reply) => {
    const { address } = z.object({ address: z.string() }).parse(request.params)
    if (!isValidSolanaAddress(address)) {
      return reply.status(400).send({ error: 'Invalid merchant Solana address.' })
    }

    const result = await prisma.invoice.updateMany({
      where: {
        merchantAddress: address,
        status: 'PENDING',
      },
      data: {
        status: 'CANCELLED',
      },
    })

    return { clearedCount: result.count }
  })

  // Buyer payment history & receipts
  app.get('/api/buyer/:address/payments', async (request, reply) => {
    const { address } = z.object({ address: z.string() }).parse(request.params)
    if (!isValidSolanaAddress(address)) {
      return reply.status(400).send({ error: 'Invalid wallet address.' })
    }

    const payments = await prisma.payment.findMany({
      where: {
        OR: [{ payerAddress: address }, { recipientAddress: address }],
      },
      orderBy: { verifiedAt: 'desc' },
      take: 30,
      include: { invoice: true },
    })

    return { payments }
  })
}
