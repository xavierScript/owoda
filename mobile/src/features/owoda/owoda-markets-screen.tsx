import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { useToast } from 'heroui-native/toast'
import { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useTheme } from '@/features/shell/data-access/use-theme'
import type { PriceAlertRecord } from './data-access/owoda-api'
import {
  useCreatePriceAlert,
  useDeletePriceAlert,
  useDiscoverMarket,
  useEvaluateAlerts,
  useNotifications,
  usePriceAlerts,
  useRwaMarkets,
  useTogglePriceAlert,
} from './data-access/use-owoda-queries'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { FxShieldCard } from './ui/fx-shield-card'
import { NairaAmount } from './ui/naira-amount'
import { OWODA_COLORS, PRESS_FEEDBACK, TABULAR_NUMS } from './ui/owoda-tokens'
import { SkeletonListRows } from './ui/skeleton'
import { TokenAvatar } from './ui/token-avatar'
import { formatNgn, formatPct } from './util/format-ngn'
import { triggerLocalNotification } from './util/register-push-notifications'

export function OwodaMarketsScreen() {
  const { account } = useMobileWallet()
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light

  const [section, setSection] = useState<'DISCOVER' | 'RWA' | 'WATCH'>('DISCOVER')
  const alertsQuery = usePriceAlerts(account?.address?.toString())
  const activeCount = (alertsQuery.data?.alerts ?? []).filter((a) => a.isActive).length

  return (
    <View style={{ flex: 1, backgroundColor: palette.canvas }}>
      <View style={{ paddingHorizontal: 18, paddingTop: 10, paddingBottom: 12, gap: 12 }}>
        <Text style={{ fontSize: 22, fontWeight: '800', letterSpacing: -0.6, color: palette.ink }}>
          Markets
        </Text>

        <View
          style={{
            flexDirection: 'row',
            backgroundColor: palette.subtle,
            borderRadius: 14,
            padding: 3,
          }}
        >
          <Pressable
            onPress={() => {
              void Haptics.selectionAsync()
              setSection('DISCOVER')
            }}
            style={{
              flex: 1,
              alignItems: 'center',
              paddingVertical: 8,
              borderRadius: 11,
              backgroundColor: section === 'DISCOVER' ? palette.surface : 'transparent',
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: section === 'DISCOVER' ? '700' : '500',
                color: section === 'DISCOVER' ? palette.ink : palette.muted,
              }}
            >
              Crypto
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              void Haptics.selectionAsync()
              setSection('RWA')
            }}
            style={{
              flex: 1,
              alignItems: 'center',
              paddingVertical: 8,
              borderRadius: 11,
              backgroundColor: section === 'RWA' ? palette.surface : 'transparent',
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: section === 'RWA' ? '700' : '500',
                color: section === 'RWA' ? palette.ink : palette.muted,
              }}
            >
              Stocks &amp; Gold
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              void Haptics.selectionAsync()
              setSection('WATCH')
            }}
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
              paddingVertical: 8,
              borderRadius: 11,
              backgroundColor: section === 'WATCH' ? palette.surface : 'transparent',
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: section === 'WATCH' ? '700' : '500',
                color: section === 'WATCH' ? palette.ink : palette.muted,
              }}
            >
              Watch
            </Text>
            {activeCount > 0 ? (
              <View
                style={{
                  backgroundColor: palette.accentSoft,
                  paddingHorizontal: 5,
                  paddingVertical: 1,
                  borderRadius: 999,
                }}
              >
                <Text style={[TABULAR_NUMS, { fontSize: 10, fontWeight: '700', color: palette.accent }]}>
                  {activeCount}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </View>
      </View>

      {section === 'DISCOVER' ? (
        <DiscoverSubView />
      ) : section === 'RWA' ? (
        <RwaStocksSubView />
      ) : (
        <PriceWatchSubView />
      )}
    </View>
  )
}

function RwaStocksSubView() {
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const [assetType, setAssetType] = useState<'all' | 'stock' | 'commodity' | 'etf'>('all')

  const rwasQuery = useRwaMarkets(assetType)

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 32, gap: 14 }}
      refreshControl={
        <RefreshControl
          refreshing={rwasQuery.isRefetching}
          onRefresh={() => void rwasQuery.refetch()}
          tintColor={palette.accent}
        />
      }
    >
      <FxShieldCard />

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[
          { id: 'all' as const, label: 'All RWAs' },
          { id: 'stock' as const, label: 'US Stocks' },
          { id: 'commodity' as const, label: 'Gold & Metals' },
          { id: 'etf' as const, label: 'ETFs' },
        ].map((f) => {
          const active = assetType === f.id
          return (
            <Pressable
              key={f.id}
              onPress={() => {
                void Haptics.selectionAsync()
                setAssetType(f.id)
              }}
              style={{
                backgroundColor: active ? palette.ink : palette.surface,
                borderWidth: active ? 0 : 1,
                borderColor: palette.hairline,
                paddingHorizontal: 12,
                paddingVertical: 7,
                borderRadius: 999,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: active ? palette.surface : palette.muted,
                }}
              >
                {f.label}
              </Text>
            </Pressable>
          )
        })}
      </View>

      {rwasQuery.isLoading ? (
        <SkeletonListRows count={7} />
      ) : (
        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 18,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          {(rwasQuery.data?.items ?? []).map((item, idx, arr) => {
            const up = (item.change24hPct ?? 0) >= 0
            return (
              <Pressable
                key={item.id}
                onPress={() =>
                  router.push({ pathname: '/markets/rwa/[id]', params: { id: item.id } })
                }
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingHorizontal: 16,
                  paddingVertical: 13,
                  borderBottomWidth: idx === arr.length - 1 ? 0 : 1,
                  borderBottomColor: palette.hairline,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, flex: 1, paddingRight: 10 }}>
                  <TokenAvatar symbol={item.symbol} logoUrl={item.logoUrl} size={36} />
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: palette.ink }} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <View
                        style={{
                          backgroundColor: palette.subtle,
                          paddingHorizontal: 6,
                          paddingVertical: 1.5,
                          borderRadius: 6,
                        }}
                      >
                        <Text style={{ fontSize: 9, fontWeight: '700', color: palette.muted, textTransform: 'uppercase' }}>
                          {item.assetType === 'commodity' ? 'GOLD' : item.assetType}
                        </Text>
                      </View>
                    </View>
                    <Text style={[TABULAR_NUMS, { fontSize: 11, color: palette.muted, marginTop: 1 }]}>
                      {item.symbol} · MCap {formatNgn(item.marketCapNgn, { compact: true })}
                    </Text>
                  </View>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                  <NairaAmount amount={item.priceNgn} size="md" color={palette.ink} align="right" />
                  <Text
                    style={[
                      TABULAR_NUMS,
                      {
                        fontSize: 11,
                        fontWeight: '600',
                        color: up ? palette.positive : palette.danger,
                        marginTop: 1,
                      },
                    ]}
                  >
                    {formatPct(item.change24hPct)}
                  </Text>
                </View>
              </Pressable>
            )
          })}
        </View>
      )}

      <CoinGeckoAttribution observedAt={rwasQuery.data?.observedAt} />
    </ScrollView>
  )
}

function DiscoverSubView() {
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light

  const [searchText, setSearchText] = useState('')
  const [filter, setFilter] = useState<'trending' | 'megafilter' | 'gainers'>('trending')

  const discoverQuery = useDiscoverMarket(searchText, filter)

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 32, gap: 14 }}
      refreshControl={
        <RefreshControl
          refreshing={discoverQuery.isRefetching}
          onRefresh={() => void discoverQuery.refetch()}
          tintColor={palette.accent}
        />
      }
    >
      {/* Search Bar */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: palette.surface,
          borderWidth: 1,
          borderColor: palette.hairline,
          borderRadius: 14,
          paddingHorizontal: 13,
          paddingVertical: 9,
          gap: 8,
        }}
      >
        <Ionicons name="search" size={17} color={palette.muted} />
        <TextInput
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Search Solana token or paste mint..."
          placeholderTextColor={palette.muted}
          autoCapitalize="none"
          autoCorrect={false}
          style={{ flex: 1, fontSize: 13, color: palette.ink }}
        />
        {searchText ? (
          <Pressable onPress={() => setSearchText('')}>
            <Ionicons name="close-circle" size={17} color={palette.muted} />
          </Pressable>
        ) : null}
      </View>

      {/* Filter Pills */}
      {!searchText.trim() ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[
            { id: 'trending' as const, label: 'Trending' },
            { id: 'megafilter' as const, label: 'Megafilter' },
            { id: 'gainers' as const, label: 'Gainers' },
          ].map((f) => {
            const active = filter === f.id
            return (
              <Pressable
                key={f.id}
                onPress={() => {
                  void Haptics.selectionAsync()
                  setFilter(f.id)
                }}
                style={{
                  backgroundColor: active ? palette.ink : palette.surface,
                  borderWidth: active ? 0 : 1,
                  borderColor: palette.hairline,
                  paddingHorizontal: 14,
                  paddingVertical: 7,
                  borderRadius: 999,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: active ? palette.surface : palette.muted,
                  }}
                >
                  {f.label}
                </Text>
              </Pressable>
            )
          })}
        </View>
      ) : null}

      {/* Grouped Hairline Market Table */}
      {discoverQuery.isLoading ? (
        <SkeletonListRows count={7} />
      ) : (
        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 18,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          {(discoverQuery.data?.items ?? []).map((item, idx, arr) => {
            const up = (item.change24hPct ?? 0) >= 0
            return (
              <Pressable
                key={item.id}
                onPress={() =>
                  router.push({ pathname: '/pay/token/[mint]', params: { mint: item.mint } })
                }
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingHorizontal: 16,
                  paddingVertical: 13,
                  borderBottomWidth: idx === arr.length - 1 ? 0 : 1,
                  borderBottomColor: palette.hairline,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, flex: 1, paddingRight: 10 }}>
                  <TokenAvatar symbol={item.symbol} logoUrl={item.logoUrl} size={36} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: palette.ink }} numberOfLines={1}>
                      {item.symbol}{' '}
                      <Text style={{ fontWeight: '400', color: palette.muted }}>{item.name}</Text>
                    </Text>
                    <Text style={[TABULAR_NUMS, { fontSize: 11, color: palette.muted, marginTop: 1 }]}>
                      Vol {formatNgn(item.volume24hNgn, { compact: true })} · Liq{' '}
                      {formatNgn(item.liquidityNgn, { compact: true })}
                    </Text>
                  </View>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                  <NairaAmount amount={item.priceNgn} size="md" color={palette.ink} align="right" />
                  <Text
                    style={[
                      TABULAR_NUMS,
                      {
                        fontSize: 11,
                        fontWeight: '600',
                        color: up ? palette.positive : palette.danger,
                        marginTop: 1,
                      },
                    ]}
                  >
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
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const insets = useSafeAreaInsets()
  const { toast } = useToast()

  const address = account?.address?.toString()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [tokenInput, setTokenInput] = useState('SOL')
  const [conditionType, setConditionType] =
    useState<PriceAlertRecord['conditionType']>('PRICE_NGN_BELOW')
  const [thresholdStr, setThresholdStr] = useState('90000')
  const [cooldownMinutes, setCooldownMinutes] = useState(30)

  const alertsQuery = usePriceAlerts(address)
  const notificationsQuery = useNotifications(address)
  const createAlert = useCreatePriceAlert()
  const toggleAlert = useTogglePriceAlert(address)
  const deleteAlert = useDeletePriceAlert(address)
  const evaluateNow = useEvaluateAlerts(address)

  async function handleCreate() {
    if (!address) {
      toast.show({
        label: 'Connect wallet first',
        description: 'Connect your Solana wallet to save Price Watch rules.',
        variant: 'warning',
        placement: 'bottom',
      })
      return
    }
    const threshold = Number(thresholdStr.replace(/,/g, ''))
    if (!threshold || threshold <= 0) {
      toast.show({
        label: 'Invalid threshold',
        description: 'Enter a positive Naira or percentage threshold.',
        variant: 'warning',
        placement: 'bottom',
      })
      return
    }

    try {
      const res = await createAlert.mutateAsync({
        walletAddress: address,
        tokenMintOrSymbol: tokenInput.trim(),
        conditionType,
        threshold,
        cooldownMinutes,
      })
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      setSheetOpen(false)
      toast.show({
        label: `Watching ${res.alert.tokenSymbol}`,
        description: `Current CoinGecko valuation: ${formatNgn(res.currentPriceNgn)}.`,
        variant: 'success',
        placement: 'bottom',
      })
    } catch (err) {
      toast.show({
        label: 'Could not save rule',
        description: err instanceof Error ? err.message : String(err),
        variant: 'danger',
        placement: 'bottom',
      })
    }
  }

  async function handleEvaluateNow() {
    try {
      const res = await evaluateNow.mutateAsync()
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
      if (res.triggered > 0) {
        void triggerLocalNotification(
          `Owoda Price Watch (${res.triggered} triggered)`,
          'Open Markets → Price Watch to view live CoinGecko market context.',
        )
      }
      toast.show({
        label: 'Watch rules checked',
        description: `Evaluated ${res.checked} active rule(s) · ${res.triggered} triggered.`,
        variant: res.triggered > 0 ? 'success' : 'default',
        placement: 'bottom',
      })
    } catch (err) {
      toast.show({
        label: 'Evaluation failed',
        description: err instanceof Error ? err.message : String(err),
        variant: 'danger',
        placement: 'bottom',
      })
    }
  }

  function confirmDelete(alert: PriceAlertRecord) {
    Alert.alert(
      'Delete watch rule?',
      `Stop monitoring ${alert.tokenSymbol}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteAlert.mutate(alert.id),
        },
      ],
    )
  }

  const conditionOptions: { id: PriceAlertRecord['conditionType']; label: string }[] = [
    { id: 'PRICE_NGN_BELOW', label: '₦ Below' },
    { id: 'PRICE_NGN_ABOVE', label: '₦ Above' },
    { id: 'CHANGE_24H_PCT', label: '24h % Move' },
    { id: 'LIQUIDITY_DROP_PCT', label: 'Liquidity Drop %' },
  ]

  return (
    <>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 32, gap: 18 }}
      >
        {/* Clean Action Header (State-First, No Bulky Inline Form!) */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>
            Active Watch Rules
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable
              disabled={evaluateNow.isPending}
              onPress={() => void handleEvaluateNow()}
              style={{
                borderWidth: 1,
                borderColor: palette.hairline,
                backgroundColor: palette.surface,
                paddingHorizontal: 12,
                paddingVertical: 7,
                borderRadius: 999,
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: '600', color: palette.ink }}>
                {evaluateNow.isPending ? 'Checking...' : 'Check Now'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                void Haptics.selectionAsync()
                setSheetOpen(true)
              }}
              style={{
                backgroundColor: palette.accent,
                paddingHorizontal: 13,
                paddingVertical: 7,
                borderRadius: 999,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Ionicons name="add" size={14} color="#FFFFFF" />
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#FFFFFF' }}>New Alert</Text>
            </Pressable>
          </View>
        </View>

        {/* Active Rules Grouped Surface */}
        {!address ? (
          <View
            style={{
              backgroundColor: palette.surface,
              borderRadius: 18,
              padding: 18,
              borderWidth: 1,
              borderColor: palette.hairline,
            }}
          >
            <Text style={{ fontSize: 13, color: palette.muted }}>
              Connect your Solana wallet to set Naira price, volatility, and liquidity alerts.
            </Text>
          </View>
        ) : alertsQuery.isLoading ? (
          <SkeletonListRows count={3} />
        ) : (alertsQuery.data?.alerts.length ?? 0) === 0 ? (
          <View
            style={{
              backgroundColor: palette.surface,
              borderRadius: 18,
              padding: 20,
              borderWidth: 1,
              borderColor: palette.hairline,
              gap: 6,
            }}
          >
            <Text style={{ fontSize: 14, fontWeight: '700', color: palette.ink }}>
              No watch rules yet
            </Text>
            <Text style={{ fontSize: 12, color: palette.muted, lineHeight: 18 }}>
              Track SOL, USDC, SKR, or any Solana token by Naira target or DEX pool liquidity drop.
            </Text>
          </View>
        ) : (
          <View
            style={{
              backgroundColor: palette.surface,
              borderRadius: 18,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: palette.hairline,
            }}
          >
            {alertsQuery.data!.alerts.map((alert, idx, arr) => (
              <View
                key={alert.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  borderBottomWidth: idx === arr.length - 1 ? 0 : 1,
                  borderBottomColor: palette.hairline,
                }}
              >
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={[TABULAR_NUMS, { fontSize: 14, fontWeight: '700', color: palette.ink }]}>
                    {alert.tokenSymbol} ·{' '}
                    {alert.conditionType === 'PRICE_NGN_ABOVE'
                      ? `Above ${formatNgn(alert.threshold)}`
                      : alert.conditionType === 'PRICE_NGN_BELOW'
                        ? `Below ${formatNgn(alert.threshold)}`
                        : alert.conditionType === 'CHANGE_24H_PCT'
                          ? `24h Move ≥ ${alert.threshold}%`
                          : `Liquidity Drop ≥ ${alert.threshold}%`}
                  </Text>
                  <Text style={[TABULAR_NUMS, { fontSize: 11, color: palette.muted, marginTop: 2 }]}>
                    {alert.cooldownMinutes}m cooldown
                    {alert.lastObservedValue ? ` · Last ${formatNgn(alert.lastObservedValue)}` : ''}
                  </Text>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Switch
                    value={alert.isActive}
                    onValueChange={(v) => toggleAlert.mutate({ id: alert.id, isActive: v })}
                    trackColor={{ true: palette.accent, false: palette.hairline }}
                  />
                  <Pressable hitSlop={8} onPress={() => confirmDelete(alert)}>
                    <Ionicons name="trash-outline" size={17} color={palette.muted} />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Triggered Notification Feed */}
        {address && (notificationsQuery.data?.notifications.length ?? 0) > 0 ? (
          <View style={{ gap: 10 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>
              Triggered Alerts &amp; Receipts
            </Text>
            <View
              style={{
                backgroundColor: palette.surface,
                borderRadius: 18,
                overflow: 'hidden',
                borderWidth: 1,
                borderColor: palette.hairline,
              }}
            >
              {notificationsQuery.data!.notifications.slice(0, 10).map((n, idx, arr) => (
                <View
                  key={n.id}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 13,
                    gap: 3,
                    borderBottomWidth: idx === arr.length - 1 ? 0 : 1,
                    borderBottomColor: palette.hairline,
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>{n.title}</Text>
                  <Text style={{ fontSize: 12, color: palette.muted, lineHeight: 17 }}>{n.body}</Text>
                  <Text style={{ fontSize: 10, color: palette.muted, marginTop: 2 }}>
                    {new Date(n.createdAt).toLocaleString()}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <CoinGeckoAttribution />
      </ScrollView>

      {/* Focused Bottom Sheet Modal for Creating a New Watch Rule */}
      <Modal
        visible={sheetOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setSheetOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' }}
        >
          <Pressable style={{ flex: 1 }} onPress={() => setSheetOpen(false)} />
          <View
            style={{
              maxHeight: '86%',
              backgroundColor: palette.surface,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingTop: 12,
              paddingBottom: Math.max(20, insets.bottom + 8),
            }}
          >
            <View
              style={{
                alignSelf: 'center',
                width: 36,
                height: 4,
                borderRadius: 2,
                backgroundColor: palette.hairline,
                marginBottom: 12,
              }}
            />
            <ScrollView
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8, gap: 16 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 17, fontWeight: '800', color: palette.ink }}>
                New Price Watch Rule
              </Text>
              <Pressable onPress={() => setSheetOpen(false)} hitSlop={10}>
                <Ionicons name="close" size={22} color={palette.muted} />
              </Pressable>
            </View>

            <View style={{ gap: 8 }}>
              <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted, textTransform: 'uppercase' }}>
                Asset
              </Text>
              <View style={{ flexDirection: 'row', gap: 7 }}>
                {['SOL', 'USDC', 'SKR', 'BONK', 'JUP'].map((sym) => {
                  const selected = tokenInput.toUpperCase() === sym
                  return (
                    <Pressable
                      key={sym}
                      onPress={() => setTokenInput(sym)}
                      style={{
                        backgroundColor: selected ? palette.ink : palette.subtle,
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        borderRadius: 999,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: '700',
                          color: selected ? palette.surface : palette.ink,
                        }}
                      >
                        {sym}
                      </Text>
                    </Pressable>
                  )
                })}
              </View>
              <TextInput
                value={tokenInput}
                onChangeText={setTokenInput}
                placeholder="Symbol or Solana mint address"
                placeholderTextColor={palette.muted}
                autoCapitalize="none"
                style={{
                  backgroundColor: palette.subtle,
                  borderRadius: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 11,
                  fontSize: 13,
                  color: palette.ink,
                }}
              />
            </View>

            <View style={{ gap: 8 }}>
              <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted, textTransform: 'uppercase' }}>
                Condition
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {conditionOptions.map((c) => {
                  const selected = conditionType === c.id
                  return (
                    <Pressable
                      key={c.id}
                      onPress={() => setConditionType(c.id)}
                      style={{
                        borderWidth: 1,
                        borderColor: selected ? palette.accent : palette.hairline,
                        backgroundColor: selected ? palette.accentSoft : palette.surface,
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderRadius: 12,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: '600',
                          color: selected ? palette.accent : palette.ink,
                        }}
                      >
                        {c.label}
                      </Text>
                    </Pressable>
                  )
                })}
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted, textTransform: 'uppercase' }}>
                  {conditionType.includes('NGN') ? 'Target (₦ NGN)' : 'Threshold (%)'}
                </Text>
                <TextInput
                  value={thresholdStr}
                  onChangeText={setThresholdStr}
                  keyboardType="numeric"
                  placeholder={conditionType.includes('NGN') ? '90000' : '15'}
                  placeholderTextColor={palette.muted}
                  style={[
                    TABULAR_NUMS,
                    {
                      backgroundColor: palette.subtle,
                      borderRadius: 12,
                      paddingHorizontal: 14,
                      paddingVertical: 11,
                      fontSize: 14,
                      fontWeight: '700',
                      color: palette.ink,
                    },
                  ]}
                />
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted, textTransform: 'uppercase' }}>
                  Cooldown
                </Text>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  {[15, 30, 60].map((m) => (
                    <Pressable
                      key={m}
                      onPress={() => setCooldownMinutes(m)}
                      style={{
                        backgroundColor: cooldownMinutes === m ? palette.ink : palette.subtle,
                        paddingHorizontal: 10,
                        paddingVertical: 11,
                        borderRadius: 12,
                      }}
                    >
                      <Text
                        style={[
                          TABULAR_NUMS,
                          {
                            fontSize: 12,
                            fontWeight: '700',
                            color: cooldownMinutes === m ? palette.surface : palette.ink,
                          },
                        ]}
                      >
                        {m}m
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>

            <Pressable
              disabled={createAlert.isPending}
              onPress={() => void handleCreate()}
              style={({ pressed }) => [
                {
                  backgroundColor: palette.accent,
                  borderRadius: 14,
                  paddingVertical: 15,
                  alignItems: 'center',
                },
                pressed && PRESS_FEEDBACK,
              ]}
            >
              {createAlert.isPending ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>
                  Save Watch Rule
                </Text>
              )}
            </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  )
}
