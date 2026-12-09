import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Haptics from 'expo-haptics'
import { useToast } from 'heroui-native/toast'
import { useEffect, useRef } from 'react'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { formatNgn } from '../util/format-ngn'
import { triggerLocalNotification } from '../util/register-push-notifications'
import { readLastKnownSolBalance, writeLastKnownSolBalance } from './offline-cache'
import { clusterIdToMode, useCoreMarketRates, useWalletPortfolio } from './use-owoda-queries'

const MIN_NOTIFY_DELTA_SOL = 0.0001

/**
 * Watches the connected wallet's live SOL balance (never in Demo Portfolio mode)
 * and celebrates incoming SOL with haptics, an in-app toast, and an Android notification.
 */
export function useIncomingSolWatcher() {
  const { account } = useMobileWallet()
  const { cluster } = useAppCluster()
  const { toast } = useToast()

  const address = account?.address?.toString()
  const clusterMode = clusterIdToMode(cluster.id)

  const portfolioQuery = useWalletPortfolio(address, clusterMode, false)
  const ratesQuery = useCoreMarketRates()

  const lastKeyRef = useRef<string | null>(null)
  const lastSolRef = useRef<number | null>(null)

  const solHolding = portfolioQuery.data?.holdings.find((h) => h.symbol === 'SOL')
  const currentSol = portfolioQuery.data && !portfolioQuery.data.isDemoPreview ? (solHolding?.balance ?? 0) : null
  const solPriceNgn = ratesQuery.data?.tokens.find((t) => t.symbol === 'SOL')?.priceNgn ?? 0

  useEffect(() => {
    if (!address || currentSol === null || !Number.isFinite(currentSol)) {
      return
    }

    const identityKey = `${clusterMode}:${address}`

    // Reset baseline cleanly on mount, wallet change, or cluster switch
    if (lastKeyRef.current !== identityKey) {
      lastKeyRef.current = identityKey
      const persisted = readLastKnownSolBalance(clusterMode, address)
      if (persisted !== null && currentSol - persisted >= MIN_NOTIFY_DELTA_SOL) {
        const delta = currentSol - persisted
        const ngnVal = solPriceNgn > 0 ? delta * solPriceNgn : 0
        const ngnSuffix = ngnVal > 0 ? ` (≈ ${formatNgn(ngnVal, { compact: true })})` : ''
        const title = `+${delta.toFixed(4)} SOL received`
        const body = `Your wallet balance increased${ngnSuffix}.`
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        toast.show({
          label: title,
          description: body,
          variant: 'success',
          placement: 'top',
        })
        void triggerLocalNotification(title, body)
      }
      lastSolRef.current = currentSol
      writeLastKnownSolBalance(clusterMode, address, currentSol)
      return
    }

    const prevSol = lastSolRef.current
    if (prevSol !== null && currentSol - prevSol >= MIN_NOTIFY_DELTA_SOL) {
      const delta = currentSol - prevSol
      const ngnVal = solPriceNgn > 0 ? delta * solPriceNgn : 0
      const ngnSuffix = ngnVal > 0 ? ` (≈ ${formatNgn(ngnVal, { compact: true })})` : ''
      const title = `+${delta.toFixed(4)} SOL received`
      const body = `Funds arrived in your wallet${ngnSuffix}.`
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      toast.show({
        label: title,
        description: body,
        variant: 'success',
        placement: 'top',
      })
      void triggerLocalNotification(title, body)
    }

    lastSolRef.current = currentSol
    writeLastKnownSolBalance(clusterMode, address, currentSol)
  }, [address, clusterMode, currentSol, solPriceNgn, toast])
}
