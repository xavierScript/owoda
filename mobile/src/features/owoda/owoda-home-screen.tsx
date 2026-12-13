import Ionicons from '@expo/vector-icons/Ionicons'
import { useQuery } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Clipboard from 'expo-clipboard'
import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { useToast } from 'heroui-native/toast'
import { useEffect, useState } from 'react'
import { Alert, Pressable, RefreshControl, ScrollView, Share, Text, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import {
  setDemoMainnetPreview,
  setHasSeenHomeTips,
  setSoundboxEnabled,
  toggleHideBalances,
  useBusinessInfo,
  useDemoMainnetPreview,
  useHasSeenHomeTips,
  useHideBalances,
  useOwodaMode,
  useSoundboxEnabled,
} from './data-access/owoda-store'
import {
  clusterIdToMode,
  useClearPendingInvoices,
  useCoreMarketRates,
  useMerchantInsights,
  useResolveSkrAddressBackend,
  useSavingsPots,
  useUpdateWalletProfile,
  useWalletActivity,
  useWalletPortfolio,
  useWalletProfile,
} from './data-access/use-owoda-queries'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { FirstOpenTipsCard } from './ui/first-open-tips-card'
import { MerchantAnalyticsCard } from './ui/merchant-analytics-card'
import { ModeTogglePill } from './ui/mode-toggle-pill'
import { NairaAmount } from './ui/naira-amount'
import { NairaConverterModal } from './ui/naira-converter-modal'
import { OWODA_COLORS, PRESS_FEEDBACK, TABULAR_NUMS, cardElevation } from './ui/owoda-tokens'
import { ReceiveAddressModal } from './ui/receive-address-modal'
import { SkeletonBox, SkeletonListRows } from './ui/skeleton'
import { TokenAvatar } from './ui/token-avatar'
import { shareMerchantStatementCsv } from './util/export-merchant-csv'
import { formatNgn, formatPct, formatTokenQty, formatUsd } from './util/format-ngn'
import { registerForPushNotificationsAsync } from './util/register-push-notifications'
import { fetchUserSafeLocks } from './util/safelock-program'

export function OwodaHomeScreen() {
  const { account, connect } = useMobileWallet()
  const { client, cluster } = useAppCluster()
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const terminal = OWODA_COLORS.terminal
  const { toast } = useToast()

  const mode = useOwodaMode()
  const demoPreview = useDemoMainnetPreview()
  const hideBalances = useHideBalances()
  const hasSeenHomeTips = useHasSeenHomeTips()
  const soundboxEnabled = useSoundboxEnabled()
  const { businessName } = useBusinessInfo()
  const clusterMode = clusterIdToMode(cluster.id)

  const address = account?.address?.toString()
  const [converterOpen, setConverterOpen] = useState(false)
  const [receiveOpen, setReceiveOpen] = useState(false)
  const ratesQuery = useCoreMarketRates()
  const portfolioQuery = useWalletPortfolio(address, clusterMode, demoPreview)
  const activityQuery = useWalletActivity(address, demoPreview)
  const savingsQuery = useSavingsPots(mode === 'BUYER' ? address : undefined, clusterMode)
  const safelocksQuery = useQuery({
    queryKey: ['owoda', 'safelocks', address, clusterMode],
    queryFn: () => fetchUserSafeLocks(client, address!),
    enabled: Boolean(mode === 'BUYER' && address && clusterMode === 'devnet'),
    staleTime: 20_000,
  })
  const merchantQuery = useMerchantInsights(mode === 'MERCHANT' ? address : undefined)
  const clearPendingInvoices = useClearPendingInvoices(address)
  const profileQuery = useWalletProfile(address)
  const skrQuery = useResolveSkrAddressBackend(address)
  const updateProfile = useUpdateWalletProfile(address)

  useEffect(() => {
    if (!address) return
    let active = true
    registerForPushNotificationsAsync().then((token) => {
      if (active && token && token !== profileQuery.data?.profile.pushToken) {
        updateProfile.mutate({ pushToken: token })
      }
    })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address])

  const refreshing =
    portfolioQuery.isRefetching || merchantQuery.isRefetching || ratesQuery.isRefetching

  function onRefresh() {
    void ratesQuery.refetch()
    if (address) {
      void portfolioQuery.refetch()
      if (mode === 'MERCHANT') void merchantQuery.refetch()
    }
  }

  const skrDomain = skrQuery.data?.domain ?? profileQuery.data?.profile.skrDomain
  const sgtVerified = Boolean(profileQuery.data?.profile.sgtVerified)
  const rates = ratesQuery.data
  const solPriceNgn = rates?.tokens.find((t) => t.symbol === 'SOL')?.priceNgn ?? 0
  const safelockCount = safelocksQuery.data?.length ?? 0
  const safelockNgn =
    (safelocksQuery.data ?? []).reduce((acc, v) => acc + Number(v.depositedLamports) / 1e9, 0) *
    solPriceNgn
  const targetSaveCount = savingsQuery.data?.summary.potCount ?? 0
  const targetSaveNgn = savingsQuery.data?.summary.totalCurrentValueNgn ?? 0
  const totalSavedNgn = safelockNgn + targetSaveNgn
  const totalSaveItems = safelockCount + targetSaveCount
  const showingOfflineCache =
    (ratesQuery.isError && Boolean(ratesQuery.data)) ||
    (portfolioQuery.isError && Boolean(portfolioQuery.data))

  async function copyAddressQuick() {
    if (!address) return
    await Clipboard.setStringAsync(address)
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    toast.show({
      label: 'Address copied',
      description: 'Paste it anywhere to receive SOL or USDC.',
      variant: 'success',
      placement: 'bottom',
    })
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.canvas }}
      contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 10, paddingBottom: 32, gap: 22 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.accent} />}
    >
      {/* Top Header: Wordmark + Network Dot | Buyer/Merchant Switch */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text
            style={{
              fontSize: 22,
              fontWeight: '800',
              letterSpacing: -0.7,
              color: palette.ink,
            }}
          >
            Owoda
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              backgroundColor: palette.subtle,
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 999,
            }}
          >
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: clusterMode === 'mainnet' ? palette.positive : palette.caution,
              }}
            />
            <Text style={{ fontSize: 10, fontWeight: '600', color: palette.muted, textTransform: 'capitalize' }}>
              {clusterMode}
            </Text>
          </View>
        </View>

        <ModeTogglePill
          onChange={(nextMode) => {
            if (address) updateProfile.mutate({ mode: nextMode })
          }}
        />
      </View>

      {/* Calm Offline Cache Notice (shown only when serving saved data while offline) */}
      {showingOfflineCache ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            backgroundColor: palette.surface,
            borderRadius: 12,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          <Ionicons name="cloud-offline-outline" size={14} color={palette.caution} />
          <Text style={{ flex: 1, fontSize: 11, color: palette.muted }}>
            Offline · showing last saved Naira rates. Pull down to refresh when back online.
          </Text>
        </View>
      ) : null}

      {/* Non-Blocking First-Open Quick Tips */}
      {!hasSeenHomeTips ? (
        <FirstOpenTipsCard onDismiss={() => setHasSeenHomeTips(true)} />
      ) : null}

      {/* Disconnected Calm Welcome Sheet (compact banner when exploring Demo Portfolio) */}
      {!account && !(demoPreview && mode === 'BUYER') ? (
        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 20,
            padding: 20,
            gap: 12,
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 19, fontWeight: '700', letterSpacing: -0.4, color: palette.ink }}>
              Your Solana balance, priced in Naira.
            </Text>
            <Text style={{ fontSize: 13, lineHeight: 19, color: palette.muted }}>
              Connect your wallet to send ₦, lock savings, pay Nigerian merchants by QR, or run a voice-confirmed POS counter.
            </Text>
          </View>
          <WalletUiConnectButton connect={connect} size="lg">
            Connect Solana Wallet
          </WalletUiConnectButton>
          {mode === 'BUYER' ? (
            <Pressable
              onPress={() => setDemoMainnetPreview(true)}
              style={({ pressed }) => [
                {
                  borderRadius: 14,
                  paddingVertical: 12,
                  alignItems: 'center',
                  backgroundColor: palette.subtle,
                  borderWidth: 1,
                  borderColor: palette.hairline,
                },
                pressed && PRESS_FEEDBACK,
              ]}
            >
              <Text style={{ fontSize: 13, fontWeight: '600', color: palette.ink }}>
                Preview Live Demo Portfolio →
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {!account && demoPreview && mode === 'BUYER' ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            backgroundColor: palette.accentSoft,
            borderRadius: 14,
            paddingHorizontal: 14,
            paddingVertical: 10,
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: palette.ink }}>
              Live Demo Mode
            </Text>
            <Text style={{ fontSize: 11, color: palette.muted }}>
              Connect a wallet anytime to send ₦ or lock savings.
            </Text>
          </View>
          <Pressable
            onPress={() => void connect()}
            style={({ pressed }) => [
              {
                backgroundColor: palette.accent,
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 999,
              },
              pressed && PRESS_FEEDBACK,
            ]}
          >
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#FFFFFF' }}>Connect</Text>
          </Pressable>
        </View>
      ) : null}

      {/* PERSONAL MODE: Calm, Unboxed Personal Finance Layout */}
      {(account || demoPreview) && mode === 'BUYER' ? (
        <>
          <Animated.View entering={FadeInDown.duration(240)} style={{ gap: 14, paddingTop: 4 }}>
            {/* Quiet Identity Row */}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: palette.muted }}>
                  {demoPreview ? 'Demo Portfolio (NGN)' : 'Total Balance (NGN)'}
                </Text>
                <Pressable
                  hitSlop={10}
                  onPress={() => {
                    const nextHidden = !hideBalances
                    toggleHideBalances()
                    toast.show({
                      label: nextHidden ? 'Balances hidden' : 'Balances visible',
                      variant: 'success',
                      placement: 'bottom',
                    })
                  }}
                >
                  <Ionicons
                    name={hideBalances ? 'eye-off-outline' : 'eye-outline'}
                    size={16}
                    color={palette.muted}
                  />
                </Pressable>
              </View>
              {address ? (
                <Pressable
                  onPress={() => setReceiveOpen(true)}
                  onLongPress={() => void copyAddressQuick()}
                  style={({ pressed }) => [
                    {
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 5,
                      backgroundColor: palette.subtle,
                      paddingHorizontal: 9,
                      paddingVertical: 4,
                      borderRadius: 999,
                    },
                    pressed && PRESS_FEEDBACK,
                  ]}
                >
                  <Text style={{ fontSize: 12, fontWeight: '600', color: palette.ink }}>
                    {skrDomain ? skrDomain : ellipsify(address, 4)}
                  </Text>
                  {sgtVerified ? (
                    <Ionicons name="shield-checkmark" size={13} color={palette.accent} />
                  ) : null}
                  <Ionicons name="copy-outline" size={12} color={palette.muted} />
                </Pressable>
              ) : (
                <View
                  style={{
                    backgroundColor: palette.subtle,
                    paddingHorizontal: 9,
                    paddingVertical: 4,
                    borderRadius: 999,
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted }}>Sample Wallet</Text>
                </View>
              )}
            </View>

            {/* Hero Balance Typography */}
            {portfolioQuery.isLoading ? (
              <View style={{ gap: 10 }}>
                <SkeletonBox width={220} height={44} radius={10} />
                <SkeletonBox width={160} height={14} radius={6} />
              </View>
            ) : (
              <View style={{ gap: 6 }}>
                <NairaAmount
                  amount={portfolioQuery.data?.totalValueNgn ?? 0}
                  size="hero"
                  color={palette.ink}
                  masked={hideBalances}
                />
                <Text style={[TABULAR_NUMS, { fontSize: 13, color: palette.muted }]}>
                  {hideBalances ? '••••' : formatUsd(portfolioQuery.data?.totalValueUsd ?? 0)} · $1 ={' '}
                  {formatNgn(portfolioQuery.data?.usdToNgn ?? rates?.usdToNgn ?? 0)}
                </Text>
              </View>
            )}

            {/* Compact PnL & Mainnet Preview Strip */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  backgroundColor: palette.surface,
                  borderWidth: 1,
                  borderColor: palette.hairline,
                  borderRadius: 999,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                }}
              >
                <Text style={{ fontSize: 11, color: palette.muted }}>Profit</Text>
                <Text
                  style={[
                    TABULAR_NUMS,
                    {
                      fontSize: 11,
                      fontWeight: '700',
                      color: hideBalances
                        ? palette.muted
                        : (portfolioQuery.data?.pnl.totalPnlNgn ?? 0) >= 0
                          ? palette.positive
                          : palette.danger,
                    },
                  ]}
                >
                  {hideBalances
                    ? '••••'
                    : formatNgn(portfolioQuery.data?.pnl.realizedPnlNgn ?? 0, { signed: true, compact: true })}{' '}
                  realized
                </Text>
                <Text style={{ fontSize: 11, color: palette.hairline }}>·</Text>
                <Text
                  style={[
                    TABULAR_NUMS,
                    {
                      fontSize: 11,
                      fontWeight: '700',
                      color: hideBalances
                        ? palette.muted
                        : (portfolioQuery.data?.pnl.unrealizedPnlNgn ?? 0) >= 0
                          ? palette.positive
                          : palette.danger,
                    },
                  ]}
                >
                  {hideBalances
                    ? '••••'
                    : formatNgn(portfolioQuery.data?.pnl.unrealizedPnlNgn ?? 0, { signed: true, compact: true })}{' '}
                  open
                </Text>
              </View>

              <Pressable
                onPress={() => setDemoMainnetPreview(!demoPreview)}
                style={({ pressed }) => [
                  {
                    backgroundColor: demoPreview ? palette.accentSoft : palette.subtle,
                    borderRadius: 999,
                    paddingHorizontal: 11,
                    paddingVertical: 6,
                  },
                  pressed && PRESS_FEEDBACK,
                ]}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '600',
                    color: demoPreview ? palette.accent : palette.muted,
                  }}
                >
                  {demoPreview ? 'Demo Portfolio On' : 'Demo Portfolio'}
                </Text>
              </Pressable>
            </View>

            {/* 4-Column Quick Actions */}
            <View style={{ flexDirection: 'row', gap: 8, paddingTop: 4 }}>
              <QuickActionButton
                icon="scan-outline"
                label="Pay QR"
                primary
                palette={palette}
                onPress={() => router.push('/pay')}
              />
              <QuickActionButton
                icon="paper-plane-outline"
                label="Send ₦"
                palette={palette}
                onPress={() => router.push({ pathname: '/pay/send', params: { from: 'home' } })}
              />
              <QuickActionButton
                icon="git-branch-outline"
                label="Split ₦"
                palette={palette}
                onPress={() => router.push({ pathname: '/pay/request', params: { from: 'home' } })}
              />
              <QuickActionButton
                icon="time-outline"
                label="Activity"
                palette={palette}
                onPress={() => router.push('/activity')}
              />
            </View>

            {/* Owoda Save Entry Card (SafeLock On-Chain + Target Save) */}
            <Pressable
              onPress={() => router.push('/save')}
              style={({ pressed }) => [
                {
                  backgroundColor: isDark ? '#10221A' : '#EDF6F1',
                  borderRadius: 18,
                  padding: 15,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  borderWidth: 1,
                  borderColor: isDark ? '#1D3C2E' : '#C5E1D3',
                },
                cardElevation(isDark),
                pressed && PRESS_FEEDBACK,
              ]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    backgroundColor: palette.accent,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name="lock-closed" size={18} color="#FFFFFF" />
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                    <Text style={{ fontSize: 14, fontWeight: '800', color: palette.ink }}>
                      Owoda Save
                    </Text>
                    <View
                      style={{
                        backgroundColor: isDark ? '#1B3A2C' : '#FFFFFF',
                        paddingHorizontal: 7,
                        paddingVertical: 2,
                        borderRadius: 999,
                      }}
                    >
                      <Text style={{ fontSize: 9, fontWeight: '700', color: palette.accent }}>
                        SafeLock · Target
                      </Text>
                    </View>
                  </View>
                  <Text style={{ fontSize: 12, color: palette.muted }} numberOfLines={1}>
                    {totalSaveItems > 0
                      ? hideBalances
                        ? `₦ ••••• across ${totalSaveItems} active vault/goal${totalSaveItems === 1 ? '' : 's'}`
                        : `${formatNgn(totalSavedNgn)} saved across ${totalSaveItems} active ${totalSaveItems === 1 ? 'plan' : 'plans'}`
                      : 'Lock SOL in timed vaults or save toward Naira goals'}
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={palette.accent} />
            </Pressable>
          </Animated.View>

          {/* Compact Recent Activity Preview */}
          {(activityQuery.data?.entries.length ?? 0) > 0 ? (
            <View style={{ gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>Recent Activity</Text>
                <Pressable onPress={() => router.push('/activity')}>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: palette.accent }}>View all</Text>
                </Pressable>
              </View>
              <View
                style={{
                  backgroundColor: palette.surface,
                  borderRadius: 18,
                  overflow: 'hidden',
                  borderWidth: 1,
                  borderColor: palette.hairline,
                }}
              >
                {activityQuery.data!.entries.slice(0, 3).map((item, idx, arr) => {
                  const isIn = item.direction === 'in'
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => router.push('/activity')}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingHorizontal: 16,
                        paddingVertical: 12,
                        borderBottomWidth: idx === arr.length - 1 ? 0 : 1,
                        borderBottomColor: palette.hairline,
                      }}
                    >
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={{ fontSize: 13, fontWeight: '600', color: palette.ink }} numberOfLines={1}>
                          {item.title}
                        </Text>
                        <Text style={{ fontSize: 11, color: palette.muted }} numberOfLines={1}>
                          {item.tokenAmount} {item.tokenSymbol} · {item.cluster}
                        </Text>
                      </View>
                      <NairaAmount
                        amount={isIn ? item.amountNgn : -item.amountNgn}
                        size="sm"
                        signed
                        masked={hideBalances}
                        color={isIn ? palette.positive : palette.ink}
                        align="right"
                      />
                    </Pressable>
                  )
                })}
              </View>
            </View>
          ) : null}

          {/* Buyer Holdings Grouped Ledger */}
          <View style={{ gap: 10 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>Your Assets</Text>
            {portfolioQuery.isLoading ? (
              <SkeletonListRows count={3} />
            ) : (portfolioQuery.data?.holdings.length ?? 0) === 0 ? (
              <View
                style={{
                  backgroundColor: palette.surface,
                  borderRadius: 18,
                  padding: 18,
                  borderWidth: 1,
                  borderColor: palette.hairline,
                }}
              >
                <Text style={{ fontSize: 13, color: palette.muted, lineHeight: 19 }}>
                  No token balances on Devnet yet. Tap &ldquo;Demo Portfolio&rdquo; above to preview live Naira balances and profit tracking.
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
                {portfolioQuery.data!.holdings.slice(0, 8).map((h, idx, arr) => (
                  <Pressable
                    key={`${h.mint}-${h.symbol}`}
                    onPress={() =>
                      router.push({
                        pathname: '/pay/token/[mint]',
                        params: { mint: h.mint, from: 'home' },
                      })
                    }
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
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                      <TokenAvatar symbol={h.symbol} logoUrl={h.logoUrl} />
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 14, fontWeight: '700', color: palette.ink }} numberOfLines={1}>
                          {h.name}
                        </Text>
                        <Text style={[TABULAR_NUMS, { fontSize: 12, color: palette.muted, marginTop: 1 }]}>
                          {hideBalances ? `•••• ${h.symbol}` : `${formatTokenQty(h.balance)} ${h.symbol}`}
                        </Text>
                      </View>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <NairaAmount
                        amount={h.valueNgn}
                        size="md"
                        color={palette.ink}
                        masked={hideBalances}
                        align="right"
                      />
                      <Text style={[TABULAR_NUMS, { fontSize: 11, color: palette.muted, marginTop: 1 }]}>
                        {hideBalances ? '••••' : formatUsd(h.valueUsd)}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </>
      ) : null}

      {/* MERCHANT MODE: High-Contrast POS Register Aesthetic */}
      {account && mode === 'MERCHANT' ? (
        <>
          <View
            style={[
              {
                backgroundColor: terminal.surface,
                borderRadius: 22,
                padding: 20,
                gap: 18,
              },
              cardElevation(isDark),
            ]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 }}>
                <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: terminal.accent }} />
                <Text style={{ fontSize: 12, fontWeight: '600', color: terminal.muted }} numberOfLines={1}>
                  {profileQuery.data?.profile.businessName || 'Owoda POS Register'}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Pressable
                  onPress={() => {
                    const nextVal = !soundboxEnabled
                    setSoundboxEnabled(nextVal)
                    toast.show({
                      label: nextVal ? 'SoundBox enabled' : 'SoundBox muted',
                      description: nextVal
                        ? 'Confirmed Naira POS payments will be announced out loud.'
                        : 'Voice alerts are paused.',
                      variant: 'success',
                      placement: 'bottom',
                    })
                  }}
                  style={({ pressed }) => [
                    {
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 4,
                      backgroundColor: terminal.surfaceElevated,
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                      borderRadius: 999,
                    },
                    pressed && PRESS_FEEDBACK,
                  ]}
                >
                  <Ionicons
                    name={soundboxEnabled ? 'volume-high-outline' : 'volume-mute-outline'}
                    size={12}
                    color={soundboxEnabled ? terminal.accent : terminal.muted}
                  />
                  <Text style={{ fontSize: 10, fontWeight: '700', color: soundboxEnabled ? terminal.ink : terminal.muted }}>
                    {soundboxEnabled ? 'SoundBox' : 'Muted'}
                  </Text>
                </Pressable>
                {sgtVerified ? (
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 4,
                      backgroundColor: terminal.surfaceElevated,
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                      borderRadius: 999,
                    }}
                  >
                    <Ionicons name="shield-checkmark" size={11} color={terminal.accent} />
                    <Text style={{ fontSize: 10, fontWeight: '700', color: terminal.ink }}>Seeker POS</Text>
                  </View>
                ) : null}
              </View>
            </View>

            {merchantQuery.isLoading ? (
              <View style={{ gap: 10 }}>
                <SkeletonBox width={190} height={36} radius={8} />
                <SkeletonBox width="100%" height={48} radius={10} />
              </View>
            ) : (
              <>
                <View style={{ gap: 4 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 11, fontWeight: '600', color: terminal.muted, textTransform: 'uppercase', letterSpacing: 0.6 }}>
                      Today&apos;s Sales
                    </Text>
                    <Pressable
                      hitSlop={10}
                      onPress={() => {
                        toggleHideBalances()
                      }}
                    >
                      <Ionicons
                        name={hideBalances ? 'eye-off-outline' : 'eye-outline'}
                        size={16}
                        color={terminal.muted}
                      />
                    </Pressable>
                  </View>
                  <NairaAmount
                    amount={merchantQuery.data?.summary.revenueTodayNgn ?? 0}
                    size="xl"
                    color={terminal.ink}
                    masked={hideBalances}
                  />
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    borderTopWidth: 1,
                    borderBottomWidth: 1,
                    borderColor: terminal.hairline,
                    paddingVertical: 12,
                  }}
                >
                  <View style={{ flex: 1, paddingRight: 12, borderRightWidth: 1, borderRightColor: terminal.hairline }}>
                    <Text style={{ fontSize: 10, color: terminal.muted }}>Receipt-Time Total</Text>
                    <Text style={[TABULAR_NUMS, { fontSize: 15, fontWeight: '700', color: terminal.ink, marginTop: 2 }]}>
                      {hideBalances
                        ? '₦ •••••'
                        : formatNgn(merchantQuery.data?.summary.totalRevenueAtReceiptNgn ?? 0)}
                    </Text>
                  </View>
                  <View style={{ flex: 1, paddingLeft: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: 10, color: terminal.muted }}>Live Crypto Value</Text>
                      <Text
                        style={[
                          TABULAR_NUMS,
                          {
                            fontSize: 10,
                            fontWeight: '700',
                            color: hideBalances
                              ? terminal.muted
                              : (merchantQuery.data?.summary.holdingValueDeltaNgn ?? 0) >= 0
                                ? terminal.accent
                                : '#F87171',
                          },
                        ]}
                      >
                        {hideBalances
                          ? '••••'
                          : formatNgn(merchantQuery.data?.summary.holdingValueDeltaNgn ?? 0, {
                              signed: true,
                              compact: true,
                            })}
                      </Text>
                    </View>
                    <Text style={[TABULAR_NUMS, { fontSize: 15, fontWeight: '700', color: terminal.ink, marginTop: 2 }]}>
                      {hideBalances
                        ? '₦ •••••'
                        : formatNgn(merchantQuery.data?.summary.currentValueOfReceivedCryptoNgn ?? 0)}
                    </Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <TerminalStat label="Paid" value={String(merchantQuery.data?.summary.paidCount ?? 0)} color={terminal.accent} />
                  <TerminalStat label="Pending" value={String(merchantQuery.data?.summary.pendingCount ?? 0)} color="#F59E0B" />
                  <TerminalStat
                    label="Avg Ticket"
                    value={
                      hideBalances
                        ? '₦ •••'
                        : formatNgn(merchantQuery.data?.summary.averageOrderNgn ?? 0, { compact: true })
                    }
                    color={terminal.ink}
                  />
                  <TerminalStat
                    label="POS Fee"
                    value={merchantQuery.data?.feeSchedule?.sgtWaived || sgtVerified ? '0% SGT' : '0.25%'}
                    color={merchantQuery.data?.feeSchedule?.sgtWaived || sgtVerified ? terminal.accent : terminal.muted}
                  />
                </View>
              </>
            )}

            <Pressable
              onPress={() => router.push({ pathname: '/pay', params: { fresh: String(Date.now()) } })}
              style={({ pressed }) => [
                {
                  backgroundColor: OWODA_COLORS.dark.accent,
                  borderRadius: 14,
                  paddingVertical: 14,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                },
                pressed && PRESS_FEEDBACK,
              ]}
            >
              <Ionicons name="add" size={18} color="#FFFFFF" />
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>
                New ₦ Invoice
              </Text>
            </Pressable>
          </View>

          {/* Merchant Sales Analytics (7-Day Naira Chart, Token Mix & Net Take-Home) */}
          <MerchantAnalyticsCard
            insights={merchantQuery.data}
            isLoading={merchantQuery.isLoading}
            hideBalances={hideBalances}
            sgtVerified={sgtVerified}
          />

          {/* Merchant Recent Invoices Ledger */}
          <View style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>
                Recent Invoices
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                {(merchantQuery.data?.summary.pendingCount ?? 0) > 0 ? (
                  <Pressable
                    disabled={clearPendingInvoices.isPending}
                    onPress={() => {
                      const count = merchantQuery.data?.summary.pendingCount ?? 0
                      Alert.alert(
                        'Clear pending invoices?',
                        `Cancel ${count} unpaid pending invoice${count === 1 ? '' : 's'}? Paid receipts will not be affected.`,
                        [
                          { text: 'Keep', style: 'cancel' },
                          {
                            text: 'Clear Pending',
                            style: 'destructive',
                            onPress: () => {
                              clearPendingInvoices
                                .mutateAsync()
                                .then((res) => {
                                  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
                                  toast.show({
                                    label: 'Pending invoices cleared',
                                    description: `Cancelled ${res.clearedCount} pending invoice${res.clearedCount === 1 ? '' : 's'}.`,
                                    variant: 'success',
                                    placement: 'bottom',
                                  })
                                })
                                .catch((err) => {
                                  toast.show({
                                    label: 'Could not clear pending',
                                    description: err instanceof Error ? err.message : String(err),
                                    variant: 'danger',
                                    placement: 'bottom',
                                  })
                                })
                            },
                          },
                        ],
                      )
                    }}
                    style={({ pressed }) => [
                      {
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 4,
                        backgroundColor: palette.surface,
                        borderWidth: 1,
                        borderColor: palette.hairline,
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        borderRadius: 999,
                      },
                      pressed && PRESS_FEEDBACK,
                    ]}
                  >
                    <Ionicons name="trash-outline" size={12} color={palette.muted} />
                    <Text style={{ fontSize: 11, fontWeight: '700', color: palette.muted }}>
                      {clearPendingInvoices.isPending ? 'Clearing...' : 'Clear Pending'}
                    </Text>
                  </Pressable>
                ) : null}
                {(merchantQuery.data?.recentInvoices.length ?? 0) > 0 ? (
                  <Pressable
                    onPress={() => {
                      const list = merchantQuery.data?.recentInvoices ?? []
                      shareMerchantStatementCsv(
                        list,
                        profileQuery.data?.profile.businessName || businessName || 'Owoda Merchant',
                      )
                        .then(() => {
                          toast.show({
                            label: 'Statement ready',
                            description: `Exported ${list.length} invoice(s) as CSV.`,
                            variant: 'success',
                            placement: 'bottom',
                          })
                        })
                        .catch(() => undefined)
                    }}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 5,
                      backgroundColor: palette.surface,
                      borderWidth: 1,
                      borderColor: palette.hairline,
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 999,
                    }}
                  >
                    <Ionicons name="download-outline" size={13} color={palette.accent} />
                    <Text style={{ fontSize: 11, fontWeight: '700', color: palette.accent }}>
                      Export CSV
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
            {(merchantQuery.data?.recentInvoices.length ?? 0) === 0 ? (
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
                  No invoices yet. Tap &ldquo;New ₦ Invoice&rdquo; to accept your first Solana payment.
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
                {merchantQuery.data!.recentInvoices.slice(0, 8).map((inv, idx, arr) => {
                  const statusColor =
                    inv.status === 'PAID'
                      ? palette.positive
                      : inv.status === 'PENDING'
                        ? palette.caution
                        : palette.muted
                  return (
                    <Pressable
                      key={inv.id}
                      onPress={() =>
                        router.push({
                          pathname: '/pay/invoice/[id]',
                          params: { id: inv.id, from: 'overview' },
                        })
                      }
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
                      <View style={{ gap: 2 }}>
                        <NairaAmount
                          amount={inv.amountNgn}
                          size="md"
                          color={palette.ink}
                          masked={hideBalances}
                        />
                        <Text style={[TABULAR_NUMS, { fontSize: 12, color: palette.muted }]}>
                          {hideBalances ? `•••• ${inv.tokenSymbol}` : `${inv.tokenAmount} ${inv.tokenSymbol}`} ·{' '}
                          {new Date(inv.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: statusColor }} />
                          <Text style={{ fontSize: 12, fontWeight: '600', color: statusColor }}>
                            {inv.status === 'PAID' ? 'Paid' : inv.status === 'PENDING' ? 'Pending' : 'Expired'}
                          </Text>
                        </View>
                        {inv.status === 'PAID' && inv.payment ? (
                          <Pressable
                            hitSlop={10}
                            onPress={() =>
                              void Share.share({
                                message: `Owoda Verified Receipt\nMerchant: ${inv.merchantName}\nAmount: ${formatNgn(inv.payment!.amountNgnAtReceipt)} (${inv.tokenAmount} ${inv.tokenSymbol})\nTx: ${inv.payment!.signature}`,
                              })
                            }
                          >
                            <Ionicons name="share-outline" size={18} color={palette.muted} />
                          </Pressable>
                        ) : null}
                      </View>
                    </Pressable>
                  )
                })}
              </View>
            )}
          </View>
        </>
      ) : null}

      {/* Live Naira Pulse (Grouped Hairline Table with Real CoinGecko Logos) */}
      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>Live Naira Rates</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Pressable
              onPress={() => setConverterOpen(true)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                backgroundColor: palette.subtle,
                paddingHorizontal: 9,
                paddingVertical: 4,
                borderRadius: 999,
              }}
            >
              <Ionicons name="swap-horizontal-outline" size={12} color={palette.ink} />
              <Text style={{ fontSize: 11, fontWeight: '600', color: palette.ink }}>₦ Calc</Text>
            </Pressable>
            <Pressable onPress={() => router.push('/markets')}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: palette.accent }}>All markets</Text>
            </Pressable>
          </View>
        </View>

        {ratesQuery.isLoading ? (
          <SkeletonListRows count={5} />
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
            {(rates?.tokens ?? []).map((t, idx, arr) => {
              const up = (t.change24hPct ?? 0) >= 0
              return (
                <Pressable
                  key={t.symbol}
                  onPress={() =>
                    router.push({
                      pathname: '/pay/token/[mint]',
                      params: { mint: t.mainnetMint, from: 'home' },
                    })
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
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <TokenAvatar symbol={t.symbol} logoUrl={t.logoUrl} size={36} />
                    <View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={{ fontSize: 14, fontWeight: '700', color: palette.ink }}>{t.symbol}</Text>
                        {t.isSeekerEcosystem ? (
                          <View
                            style={{
                              backgroundColor: palette.accentSoft,
                              paddingHorizontal: 6,
                              paddingVertical: 1.5,
                              borderRadius: 6,
                            }}
                          >
                            <Text style={{ fontSize: 9, fontWeight: '700', color: palette.accent }}>
                              SEEKER
                            </Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={{ fontSize: 12, color: palette.muted }}>{t.name}</Text>
                    </View>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <NairaAmount amount={t.priceNgn} size="md" color={palette.ink} align="right" />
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
                      {formatPct(t.change24hPct)}
                    </Text>
                  </View>
                </Pressable>
              )
            })}
          </View>
        )}
      </View>

      <CoinGeckoAttribution observedAt={rates?.observedAt} />
      <NairaConverterModal visible={converterOpen} onClose={() => setConverterOpen(false)} />
      {address ? (
        <ReceiveAddressModal
          visible={receiveOpen}
          address={address}
          skrDomain={skrDomain}
          clusterMode={clusterMode}
          onClose={() => setReceiveOpen(false)}
        />
      ) : null}
    </ScrollView>
  )
}

function QuickActionButton({
  icon,
  label,
  primary = false,
  palette,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap
  label: string
  primary?: boolean
  palette: (typeof OWODA_COLORS)['light'] | (typeof OWODA_COLORS)['dark']
  onPress: () => void
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          flex: 1,
          backgroundColor: primary ? palette.accent : palette.surface,
          borderWidth: primary ? 0 : 1,
          borderColor: palette.hairline,
          borderRadius: 14,
          paddingVertical: 12,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 4,
        },
        pressed && PRESS_FEEDBACK,
      ]}
    >
      <Ionicons name={icon} size={18} color={primary ? '#FFFFFF' : palette.ink} />
      <Text
        style={{
          fontSize: 12,
          fontWeight: '600',
          color: primary ? '#FFFFFF' : palette.ink,
        }}
      >
        {label}
      </Text>
    </Pressable>
  )
}

function TerminalStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View>
      <Text style={{ fontSize: 10, color: OWODA_COLORS.terminal.muted }}>{label}</Text>
      <Text style={[TABULAR_NUMS, { fontSize: 14, fontWeight: '700', color, marginTop: 1 }]}>
        {value}
      </Text>
    </View>
  )
}
