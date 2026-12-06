import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Haptics from 'expo-haptics'
import { useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native'

import {
  useCreatePriceAlert,
  useTokenIntelligence,
  useTokenOhlcv,
} from './data-access/use-owoda-queries'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { NgnSparkline } from './ui/ngn-sparkline'
import { SafetyVerdictCard } from './ui/safety-verdict-card'
import { formatNgn, formatPct, formatUsd } from './util/format-ngn'

export function OwodaTokenScreen() {
  const { mint } = useLocalSearchParams<{ mint: string }>()
  const { account } = useMobileWallet()
  const [range, setRange] = useState<'1h' | '24h' | '7d'>('24h')

  const intelQuery = useTokenIntelligence(mint)
  const ohlcvQuery = useTokenOhlcv(mint, range)
  const createAlert = useCreatePriceAlert()

  const intel = intelQuery.data

  async function handleQuickAlert(conditionType: 'PRICE_NGN_BELOW' | 'LIQUIDITY_DROP_PCT') {
    if (!account || !intel) {
      Alert.alert('Connect Wallet', 'Connect your Solana wallet first to save Price Watch alerts.')
      return
    }

    const threshold =
      conditionType === 'PRICE_NGN_BELOW'
        ? Number((intel.priceNgn * 0.95).toFixed(2))
        : 15

    try {
      await createAlert.mutateAsync({
        walletAddress: account.address.toString(),
        tokenMintOrSymbol: intel.mint,
        conditionType,
        threshold,
      })
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      Alert.alert(
        'Price Watch Active',
        conditionType === 'PRICE_NGN_BELOW'
          ? `We will push-notify you if ${intel.symbol} drops below ${formatNgn(threshold)} (-5%).`
          : `We will push-notify you if ${intel.symbol} pool liquidity drops by 15%+.`,
      )
    } catch (err) {
      Alert.alert('Alert failed', err instanceof Error ? err.message : String(err))
    }
  }

  if (intelQuery.isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-neutral-50 dark:bg-[#060A08]">
        <ActivityIndicator size="large" color="#059669" />
        <Text className="mt-3 text-xs text-neutral-500">Running CoinGecko onchain security &amp; market scan...</Text>
      </View>
    )
  }

  if (!intel) {
    return (
      <View className="flex-1 items-center justify-center bg-neutral-50 px-6 dark:bg-[#060A08]">
        <Text className="text-base font-bold text-neutral-900 dark:text-white">Token not found</Text>
        <Text className="mt-1 text-center text-xs text-neutral-500">
          Could not load onchain CoinGecko data for this Solana mint.
        </Text>
      </View>
    )
  }

  const up = (intel.change24hPct ?? 0) >= 0

  return (
    <ScrollView
      className="flex-1 bg-neutral-50 dark:bg-[#060A08]"
      contentContainerClassName="gap-4 px-4 pb-10 pt-4"
    >
      {/* Header Price in Naira */}
      <View className="gap-2 rounded-3xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-xl font-extrabold text-neutral-900 dark:text-white">
              {intel.name} ({intel.symbol})
            </Text>
            <Text className="font-mono text-[11px] text-neutral-500">
              {intel.mint.slice(0, 12)}...{intel.mint.slice(-6)}
            </Text>
          </View>
          <View className={`rounded-full px-3 py-1 ${up ? 'bg-emerald-100 dark:bg-emerald-950' : 'bg-red-100 dark:bg-red-950'}`}>
            <Text className={`text-xs font-bold ${up ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-600 dark:text-red-300'}`}>
              {formatPct(intel.change24hPct)}
            </Text>
          </View>
        </View>

        <Text className="text-4xl font-extrabold text-neutral-900 dark:text-white">
          {formatNgn(intel.priceNgn)}
        </Text>
        <Text className="text-xs text-neutral-500">{formatUsd(intel.priceUsd)} USD</Text>

        <View className="mt-2 flex-row gap-2">
          <StatBox label="Liquidity" value={formatNgn(intel.liquidityNgn, { compact: true })} />
          <StatBox label="24h Vol" value={formatNgn(intel.volume24hNgn, { compact: true })} />
          <StatBox
            label="Holders"
            value={intel.holdersCount ? intel.holdersCount.toLocaleString() : '—'}
          />
        </View>
      </View>

      {/* Naira OHLCV Chart */}
      <View className="gap-2">
        <View className="flex-row items-center justify-between">
          <Text className="text-sm font-bold text-neutral-900 dark:text-white">
            NGN Price History
          </Text>
          <View className="flex-row gap-1.5">
            {(['1h', '24h', '7d'] as const).map((r) => (
              <Pressable
                key={r}
                onPress={() => setRange(r)}
                className={`rounded-full px-3 py-1 ${
                  range === r ? 'bg-emerald-600' : 'bg-neutral-200 dark:bg-neutral-800'
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    range === r ? 'text-white' : 'text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  {r}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        {ohlcvQuery.isLoading ? (
          <View className="h-[140px] items-center justify-center rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
            <ActivityIndicator color="#059669" />
          </View>
        ) : (
          <NgnSparkline candles={ohlcvQuery.data?.candles ?? []} />
        )}
      </View>

      {/* Owoda CoinGecko Safety Guard */}
      <SafetyVerdictCard safety={intel.safety} />

      {/* 1-Tap Price Watch Shortcuts */}
      <View className="flex-row gap-2.5">
        <Pressable
          disabled={createAlert.isPending}
          onPress={() => void handleQuickAlert('PRICE_NGN_BELOW')}
          className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 py-3.5"
        >
          <Ionicons name="notifications-outline" size={16} color="#FFFFFF" />
          <Text className="text-xs font-bold text-white">Alert -5% Dip (₦)</Text>
        </Pressable>
        <Pressable
          disabled={createAlert.isPending}
          onPress={() => void handleQuickAlert('LIQUIDITY_DROP_PCT')}
          className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl border border-emerald-600 py-3.5"
        >
          <Ionicons name="water-outline" size={16} color="#059669" />
          <Text className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
            Liquidity Guard
          </Text>
        </Pressable>
      </View>

      {/* Top Solana DEX Pools */}
      {intel.topPools.length > 0 ? (
        <View className="gap-2 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
          <Text className="text-sm font-bold text-neutral-900 dark:text-white">
            Top Solana Liquidity Pools
          </Text>
          {intel.topPools.slice(0, 3).map((pool) => (
            <View
              key={pool.address}
              className="flex-row items-center justify-between border-t border-neutral-100 pt-2.5 dark:border-neutral-800"
            >
              <Text className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                {pool.name}
              </Text>
              <Text className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                {formatNgn(pool.reserveNgn, { compact: true })} TVL
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      <CoinGeckoAttribution observedAt={intel.observedAt} />
    </ScrollView>
  )
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 rounded-xl bg-neutral-100 p-2.5 dark:bg-neutral-800">
      <Text className="text-[10px] uppercase text-neutral-500">{label}</Text>
      <Text className="mt-0.5 text-xs font-bold text-neutral-900 dark:text-white">{value}</Text>
    </View>
  )
}
