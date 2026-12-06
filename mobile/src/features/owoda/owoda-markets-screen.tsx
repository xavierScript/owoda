import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native'

import type { PriceAlertRecord } from './data-access/owoda-api'
import {
  useCreatePriceAlert,
  useDeletePriceAlert,
  useDiscoverMarket,
  useEvaluateAlerts,
  useNotifications,
  usePriceAlerts,
  useTogglePriceAlert,
} from './data-access/use-owoda-queries'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { formatNgn, formatPct } from './util/format-ngn'
import { triggerLocalNotification } from './util/register-push-notifications'

export function OwodaMarketsScreen() {
  const [section, setSection] = useState<'DISCOVER' | 'WATCH'>('DISCOVER')

  return (
    <View className="flex-1 bg-neutral-50 dark:bg-[#060A08]">
      <View className="px-4 pb-2 pt-3">
        <Text className="text-2xl font-extrabold text-neutral-900 dark:text-white">
          Markets &amp; Watch
        </Text>
        <View className="mt-3 flex-row rounded-2xl border border-neutral-200 bg-neutral-100 p-1 dark:border-neutral-800 dark:bg-neutral-900">
          <Pressable
            onPress={() => setSection('DISCOVER')}
            className={`flex-1 items-center rounded-xl py-2 ${
              section === 'DISCOVER' ? 'bg-emerald-600' : 'bg-transparent'
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                section === 'DISCOVER' ? 'text-white' : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              Discover Solana
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setSection('WATCH')}
            className={`flex-1 items-center rounded-xl py-2 ${
              section === 'WATCH' ? 'bg-emerald-600' : 'bg-transparent'
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                section === 'WATCH' ? 'text-white' : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              Price Watch Alerts
            </Text>
          </Pressable>
        </View>
      </View>

      {section === 'DISCOVER' ? <DiscoverSubView /> : <PriceWatchSubView />}
    </View>
  )
}

function DiscoverSubView() {
  const [searchText, setSearchText] = useState('')
  const [filter, setFilter] = useState<'trending' | 'megafilter' | 'gainers'>('trending')

  const discoverQuery = useDiscoverMarket(searchText, filter)

  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="gap-4 px-4 pb-10 pt-2"
      refreshControl={
        <RefreshControl
          refreshing={discoverQuery.isRefetching}
          onRefresh={() => void discoverQuery.refetch()}
          tintColor="#059669"
        />
      }
    >
      {/* Search Bar */}
      <View className="flex-row items-center rounded-2xl border border-neutral-200 bg-white px-3.5 py-2.5 dark:border-neutral-800 dark:bg-neutral-900">
        <Ionicons name="search" size={18} color="#9CA3AF" />
        <TextInput
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Search Solana token name, symbol, or mint..."
          placeholderTextColor="#9CA3AF"
          autoCapitalize="none"
          autoCorrect={false}
          className="ml-2 flex-1 text-sm text-neutral-900 dark:text-white"
        />
        {searchText ? (
          <Pressable onPress={() => setSearchText('')}>
            <Ionicons name="close-circle" size={18} color="#9CA3AF" />
          </Pressable>
        ) : null}
      </View>

      {/* Filter Chips */}
      {!searchText.trim() ? (
        <View className="flex-row gap-2">
          {[
            { id: 'trending' as const, label: 'Trending Pools' },
            { id: 'megafilter' as const, label: 'Solana Megafilter' },
            { id: 'gainers' as const, label: 'Top Gainers' },
          ].map((f) => (
            <Pressable
              key={f.id}
              onPress={() => setFilter(f.id)}
              className={`rounded-full px-3.5 py-1.5 ${
                filter === f.id
                  ? 'bg-emerald-600'
                  : 'border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900'
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  filter === f.id ? 'text-white' : 'text-neutral-700 dark:text-neutral-300'
                }`}
              >
                {f.label}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {/* Token List */}
      {discoverQuery.isLoading ? (
        <ActivityIndicator size="large" color="#059669" style={{ marginTop: 32 }} />
      ) : (
        <View className="gap-2.5">
          {(discoverQuery.data?.items ?? []).map((item) => {
            const up = (item.change24hPct ?? 0) >= 0
            return (
              <Pressable
                key={item.id}
                onPress={() =>
                  router.push({ pathname: '/pay/token/[mint]', params: { mint: item.mint } })
                }
                className="flex-row items-center justify-between rounded-2xl border border-neutral-200 bg-white p-3.5 dark:border-neutral-800 dark:bg-neutral-900"
              >
                <View className="flex-1 pr-3">
                  <Text className="text-sm font-bold text-neutral-900 dark:text-white" numberOfLines={1}>
                    {item.symbol}{' '}
                    <Text className="font-normal text-neutral-500">· {item.name}</Text>
                  </Text>
                  <Text className="mt-0.5 text-[11px] text-neutral-500">
                    Vol {formatNgn(item.volume24hNgn, { compact: true })} · Liq{' '}
                    {formatNgn(item.liquidityNgn, { compact: true })}
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-sm font-bold text-neutral-900 dark:text-white">
                    {formatNgn(item.priceNgn)}
                  </Text>
                  <Text className={`text-xs font-semibold ${up ? 'text-emerald-600' : 'text-red-500'}`}>
                    {formatPct(item.change24hPct)}
                  </Text>
                </View>
              </Pressable>
            )
          })}
        </View>
      )}

      <CoinGeckoAttribution observedAt={discoverQuery.data?.observedAt} />
    </ScrollView>
  )
}

function PriceWatchSubView() {
  const { account } = useMobileWallet()
  const address = account?.address?.toString()

  const [tokenInput, setTokenInput] = useState('SOL')
  const [conditionType, setConditionType] =
    useState<PriceAlertRecord['conditionType']>('PRICE_NGN_BELOW')
  const [thresholdStr, setThresholdStr] = useState('90000')

  const alertsQuery = usePriceAlerts(address)
  const notificationsQuery = useNotifications(address)
  const createAlert = useCreatePriceAlert()
  const toggleAlert = useTogglePriceAlert(address)
  const deleteAlert = useDeletePriceAlert(address)
  const evaluateNow = useEvaluateAlerts(address)

  async function handleCreate() {
    if (!address) {
      Alert.alert('Connect Wallet', 'Connect your Solana wallet to save Price Watch rules.')
      return
    }
    const threshold = Number(thresholdStr.replace(/,/g, ''))
    if (!threshold || threshold <= 0) {
      Alert.alert('Invalid threshold', 'Enter a positive threshold value.')
      return
    }

    try {
      const res = await createAlert.mutateAsync({
        walletAddress: address,
        tokenMintOrSymbol: tokenInput.trim(),
        conditionType,
        threshold,
        cooldownMinutes: 15,
      })
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      Alert.alert(
        'Alert Created',
        `Monitoring ${res.alert.tokenSymbol} (live: ${formatNgn(res.currentPriceNgn)}).`,
      )
    } catch (err) {
      Alert.alert('Could not create alert', err instanceof Error ? err.message : String(err))
    }
  }

  async function handleEvaluateNow() {
    try {
      const res = await evaluateNow.mutateAsync()
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
      if (res.triggered > 0) {
        void triggerLocalNotification(
          `Owoda Price Watch (${res.triggered} triggered)`,
          'Open Markets → Price Watch to inspect live market context.',
        )
      }
      Alert.alert(
        'Alerts Evaluated',
        `Checked ${res.checked} active rule(s). Triggered: ${res.triggered}.`,
      )
    } catch (err) {
      Alert.alert('Evaluation error', err instanceof Error ? err.message : String(err))
    }
  }

  const conditionOptions: { id: PriceAlertRecord['conditionType']; label: string }[] = [
    { id: 'PRICE_NGN_BELOW', label: '₦ Below' },
    { id: 'PRICE_NGN_ABOVE', label: '₦ Above' },
    { id: 'CHANGE_24H_PCT', label: '24h % Move' },
    { id: 'LIQUIDITY_DROP_PCT', label: 'Liq Drop %' },
  ]

  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="gap-4 px-4 pb-10 pt-2"
    >
      {/* Create Alert Form */}
      <View className="gap-3 rounded-3xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <Text className="text-sm font-bold text-neutral-900 dark:text-white">
          New Smart Price Watch Rule
        </Text>

        <View className="flex-row gap-2">
          {['SOL', 'USDC', 'SKR', 'BONK', 'JUP'].map((sym) => (
            <Pressable
              key={sym}
              onPress={() => setTokenInput(sym)}
              className={`rounded-full px-3 py-1.5 ${
                tokenInput.toUpperCase() === sym
                  ? 'bg-emerald-600'
                  : 'bg-neutral-100 dark:bg-neutral-800'
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  tokenInput.toUpperCase() === sym
                    ? 'text-white'
                    : 'text-neutral-700 dark:text-neutral-300'
                }`}
              >
                {sym}
              </Text>
            </Pressable>
          ))}
        </View>

        <TextInput
          value={tokenInput}
          onChangeText={setTokenInput}
          placeholder="Token symbol or Solana mint address"
          placeholderTextColor="#9CA3AF"
          autoCapitalize="none"
          className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
        />

        <View className="flex-row flex-wrap gap-2">
          {conditionOptions.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => setConditionType(c.id)}
              className={`rounded-xl border px-3 py-2 ${
                conditionType === c.id
                  ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60'
                  : 'border-neutral-200 dark:border-neutral-700'
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  conditionType === c.id
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                {c.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <TextInput
          value={thresholdStr}
          onChangeText={setThresholdStr}
          keyboardType="numeric"
          placeholder={conditionType.includes('NGN') ? 'Target in ₦ NGN' : 'Threshold % (e.g. 5 or 15)'}
          placeholderTextColor="#9CA3AF"
          className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
        />

        <View className="flex-row gap-2">
          <Pressable
            disabled={createAlert.isPending}
            onPress={() => void handleCreate()}
            className="flex-1 items-center rounded-xl bg-emerald-600 py-3"
          >
            {createAlert.isPending ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="text-xs font-bold text-white">Save Alert</Text>
            )}
          </Pressable>
          <Pressable
            disabled={evaluateNow.isPending}
            onPress={() => void handleEvaluateNow()}
            className="items-center justify-center rounded-xl border border-emerald-600 px-4 py-3"
          >
            <Text className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
              {evaluateNow.isPending ? 'Checking...' : 'Check Now'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Active Rules List */}
      <View className="gap-2.5">
        <Text className="text-sm font-bold text-neutral-900 dark:text-white">
          Your Active Watch Rules
        </Text>
        {!address ? (
          <Text className="text-xs text-neutral-500">Connect your wallet to manage Price Watch rules.</Text>
        ) : (alertsQuery.data?.alerts.length ?? 0) === 0 ? (
          <Text className="text-xs text-neutral-500">No Price Watch rules yet. Add one above!</Text>
        ) : (
          alertsQuery.data!.alerts.map((alert) => (
            <View
              key={alert.id}
              className="flex-row items-center justify-between rounded-2xl border border-neutral-200 bg-white p-3.5 dark:border-neutral-800 dark:bg-neutral-900"
            >
              <View className="flex-1 pr-2">
                <Text className="text-sm font-bold text-neutral-900 dark:text-white">
                  {alert.tokenSymbol} ·{' '}
                  {alert.conditionType === 'PRICE_NGN_ABOVE'
                    ? `Above ${formatNgn(alert.threshold)}`
                    : alert.conditionType === 'PRICE_NGN_BELOW'
                      ? `Below ${formatNgn(alert.threshold)}`
                      : alert.conditionType === 'CHANGE_24H_PCT'
                        ? `24h Move ≥ ${alert.threshold}%`
                        : `Liquidity Drop ≥ ${alert.threshold}%`}
                </Text>
                <Text className="mt-0.5 text-[11px] text-neutral-500">
                  Cooldown: {alert.cooldownMinutes}m
                  {alert.lastObservedValue ? ` · Last: ${formatNgn(alert.lastObservedValue)}` : ''}
                </Text>
              </View>
              <View className="flex-row items-center gap-2">
                <Switch
                  value={alert.isActive}
                  onValueChange={(v) => toggleAlert.mutate({ id: alert.id, isActive: v })}
                  trackColor={{ true: '#059669', false: '#9CA3AF' }}
                />
                <Pressable onPress={() => deleteAlert.mutate(alert.id)}>
                  <Ionicons name="trash-outline" size={18} color="#EF4444" />
                </Pressable>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Triggered Notifications Feed */}
      {address && (notificationsQuery.data?.notifications.length ?? 0) > 0 ? (
        <View className="gap-2.5">
          <Text className="text-sm font-bold text-neutral-900 dark:text-white">
            Recent Notifications
          </Text>
          {notificationsQuery.data!.notifications.slice(0, 10).map((n) => (
            <View
              key={n.id}
              className="gap-1 rounded-2xl border border-emerald-200/60 bg-emerald-50/50 p-3.5 dark:border-emerald-900/50 dark:bg-emerald-950/30"
            >
              <Text className="text-xs font-bold text-neutral-900 dark:text-white">{n.title}</Text>
              <Text className="text-xs text-neutral-600 dark:text-neutral-300">{n.body}</Text>
              <Text className="text-[10px] text-neutral-400">
                {new Date(n.createdAt).toLocaleString()}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      <CoinGeckoAttribution />
    </ScrollView>
  )
}
