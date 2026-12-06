import { prisma } from '../lib/prisma.js'
import { getTokenIntelligenceAndSafety, getTokenQuoteNgn } from './coingecko.js'
import { notifyWallet } from './push.js'

function formatNgn(amount: number): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`
}

export async function evaluateAllPriceAlerts(): Promise<{ checked: number; triggered: number }> {
  const activeAlerts = await prisma.priceAlert.findMany({
    where: { isActive: true },
  })

  if (activeAlerts.length === 0) {
    return { checked: 0, triggered: 0 }
  }

  let triggered = 0
  const now = new Date()

  for (const alert of activeAlerts) {
    try {
      // Enforce cooldown so users don't get spammed while a token stays across threshold
      if (alert.lastTriggeredAt) {
        const elapsedMs = now.getTime() - alert.lastTriggeredAt.getTime()
        if (elapsedMs < alert.cooldownMinutes * 60_000) {
          continue
        }
      }

      const quote = await getTokenQuoteNgn(alert.tokenMint)
      let fired = false
      let observedValue = quote.priceNgn
      let title = ''
      let body = ''

      if (alert.conditionType === 'PRICE_NGN_ABOVE' && quote.priceNgn >= alert.threshold) {
        fired = true
        title = `${alert.tokenSymbol} crossed above ${formatNgn(alert.threshold)}`
        body = `${alert.tokenSymbol} is now ${formatNgn(quote.priceNgn)} (${quote.change24hPct !== null ? `${quote.change24hPct >= 0 ? '+' : ''}${quote.change24hPct.toFixed(1)}% 24h` : 'live CoinGecko'}).`
      } else if (alert.conditionType === 'PRICE_NGN_BELOW' && quote.priceNgn <= alert.threshold) {
        fired = true
        title = `${alert.tokenSymbol} dipped below ${formatNgn(alert.threshold)}`
        body = `${alert.tokenSymbol} is now ${formatNgn(quote.priceNgn)}. Check liquidity and market context before spending.`
      } else if (
        alert.conditionType === 'CHANGE_24H_PCT' &&
        quote.change24hPct !== null &&
        Math.abs(quote.change24hPct) >= Math.abs(alert.threshold)
      ) {
        fired = true
        observedValue = quote.change24hPct
        const dir = quote.change24hPct >= 0 ? 'up' : 'down'
        title = `${alert.tokenSymbol} moved ${dir} ${Math.abs(quote.change24hPct).toFixed(1)}% in 24h`
        body = `Current Naira valuation: ${formatNgn(quote.priceNgn)}. Powered by CoinGecko.`
      } else if (alert.conditionType === 'LIQUIDITY_DROP_PCT') {
        const intel = await getTokenIntelligenceAndSafety(alert.tokenMint)
        const currentLiquidity = intel.liquidityUsd ?? 0
        observedValue = currentLiquidity
        const baseline = alert.baselineValue ?? currentLiquidity
        if (!alert.baselineValue && currentLiquidity > 0) {
          await prisma.priceAlert.update({
            where: { id: alert.id },
            data: { baselineValue: currentLiquidity, lastObservedValue: currentLiquidity },
          })
          continue
        }
        if (baseline > 0 && currentLiquidity > 0) {
          const dropPct = ((baseline - currentLiquidity) / baseline) * 100
          if (dropPct >= alert.threshold) {
            fired = true
            title = `${alert.tokenSymbol} pool liquidity dropped ${dropPct.toFixed(1)}%`
            body = `Liquidity fell to ${formatNgn(currentLiquidity * quote.usdToNgn)}. Review pool health before accepting or swapping.`
          }
        }
      }

      if (fired) {
        triggered += 1
        await prisma.priceAlert.update({
          where: { id: alert.id },
          data: {
            lastTriggeredAt: now,
            lastObservedValue: observedValue,
          },
        })
        await notifyWallet({
          walletAddress: alert.walletAddress,
          alertId: alert.id,
          type: 'PRICE_WATCH',
          title,
          body,
          data: {
            tokenMint: alert.tokenMint,
            tokenSymbol: alert.tokenSymbol,
            priceNgn: quote.priceNgn,
          },
        })
      } else {
        await prisma.priceAlert.update({
          where: { id: alert.id },
          data: { lastObservedValue: observedValue },
        })
      }
    } catch (err) {
      console.warn(`Alert evaluation failed for ${alert.id}:`, err)
    }
  }

  return { checked: activeAlerts.length, triggered }
}

let workerHandle: NodeJS.Timeout | null = null

export function startPriceWatchWorker(): void {
  if (workerHandle) return
  workerHandle = setInterval(() => {
    evaluateAllPriceAlerts().catch((err) => console.warn('Price watch loop error:', err))
  }, 60_000)
}

export function stopPriceWatchWorker(): void {
  if (workerHandle) {
    clearInterval(workerHandle)
    workerHandle = null
  }
}
