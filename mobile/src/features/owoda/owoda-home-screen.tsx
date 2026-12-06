import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { useEffect } from 'react'
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Share, Text, View } from 'react-native'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import {
  setDemoMainnetPreview,
  useDemoMainnetPreview,
  useOwodaMode,
} from './data-access/owoda-store'
import {
  clusterIdToMode,
  useCoreMarketRates,
  useMerchantInsights,
  useResolveSkrAddressBackend,
  useUpdateWalletProfile,
  useWalletPortfolio,
  useWalletProfile,
} from './data-access/use-owoda-queries'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { ModeTogglePill } from './ui/mode-toggle-pill'
import { formatNgn, formatPct, formatTokenQty, formatUsd } from './util/format-ngn'
import { registerForPushNotificationsAsync } from './util/register-push-notifications'

export function OwodaHomeScreen() {
  const { account, connect } = useMobileWallet()
  const { cluster } = useAppCluster()
  const mode = useOwodaMode()
  const demoPreview = useDemoMainnetPreview()
  const clusterMode = clusterIdToMode(cluster.id)

  const address = account?.address?.toString()
  const ratesQuery = useCoreMarketRates()
  const portfolioQuery = useWalletPortfolio(address, clusterMode, demoPreview)
  const merchantQuery = useMerchantInsights(mode === 'MERCHANT' ? address : undefined)
  const profileQuery = useWalletProfile(address)
  const skrQuery = useResolveSkrAddressBackend(address)
  const updateProfile = useUpdateWalletProfile(address)

  // Register Android push notification token when wallet connects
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

  return (
    <ScrollView
      className="flex-1 bg-neutral-50 dark:bg-[#060A08]"
      contentContainerClassName="gap-5 px-4 pb-10 pt-3"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
    >
      {/* Top Bar: Owoda Brand + Buyer/Merchant Role Switcher */}
      <View className="flex-row items-center justify-between">
        <View>
          <View className="flex-row items-center gap-2">
            <Text className="text-2xl font-extrabold tracking-tight text-emerald-700 dark:text-emerald-400">
              Owoda
            </Text>
            <View className="rounded-full bg-emerald-100 px-2 py-0.5 dark:bg-emerald-950">
              <Text className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                {clusterMode}
              </Text>
            </View>
          </View>
          <Text className="text-xs text-neutral-500 dark:text-neutral-400">
            Your crypto. Your spending. Your naira.
          </Text>
        </View>
        <ModeTogglePill
          onChange={(nextMode) => {
            if (address) updateProfile.mutate({ mode: nextMode })
          }}
        />
      </View>

      {/* Connected Wallet Identity Strip or Connect CTA */}
      {!account ? (
        <View className="gap-4 rounded-3xl border border-emerald-200 bg-emerald-950 p-5 dark:border-emerald-900">
          <View className="gap-1">
            <Text className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
              Solana Mobile Wallet Adapter
            </Text>
            <Text className="text-xl font-bold text-white">Connect your Solana wallet to start</Text>
            <Text className="text-xs leading-5 text-emerald-100/80">
              Non-custodial Naira valuations, instant merchant QR checkout, CoinGecko token safety checks, and smart Price Watch alerts.
            </Text>
          </View>
          <WalletUiConnectButton connect={connect} size="lg">
            Connect Solana Wallet
          </WalletUiConnectButton>
        </View>
      ) : (
        <View className="flex-row items-center justify-between rounded-2xl border border-neutral-200 bg-white px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900">
          <View className="flex-row items-center gap-2.5">
            <View className="h-9 w-9 items-center justify-center rounded-full bg-emerald-600/15">
              <Ionicons name="wallet" size={18} color="#059669" />
            </View>
            <View>
              <View className="flex-row items-center gap-1.5">
                <Text className="text-sm font-bold text-neutral-900 dark:text-white">
                  {skrDomain ? skrDomain : ellipsify(address!, 6)}
                </Text>
                {sgtVerified ? (
                  <View className="flex-row items-center gap-0.5 rounded-full bg-emerald-600 px-2 py-0.5">
                    <Ionicons name="shield-checkmark" size={10} color="#FFF" />
                    <Text className="text-[10px] font-bold text-white">Seeker</Text>
                  </View>
                ) : null}
              </View>
              <Text className="text-[11px] text-neutral-500 dark:text-neutral-400">
                {skrDomain ? ellipsify(address!, 6) : mode === 'MERCHANT' ? 'Merchant Receiving Wallet' : 'Connected via MWA'}
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => router.push('/settings')}
            className="rounded-full bg-neutral-100 px-3 py-1.5 dark:bg-neutral-800"
          >
            <Text className="text-xs font-semibold text-neutral-700 dark:text-neutral-200">Profile</Text>
          </Pressable>
        </View>
      )}

      {/* BUYER MODE DASHBOARD */}
      {mode === 'BUYER' ? (
        <>
          {account ? (
            <View className="gap-4 rounded-3xl bg-emerald-700 p-5 dark:bg-emerald-900">
              <View className="flex-row items-center justify-between">
                <Text className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
                  {demoPreview ? 'Mainnet Wallet Preview (NGN)' : 'Total Portfolio Value (NGN)'}
                </Text>
                <Pressable
                  onPress={() => {
                    void Haptics.selectionAsync()
                    setDemoMainnetPreview(!demoPreview)
                  }}
                  className={`rounded-full px-2.5 py-1 ${
                    demoPreview ? 'bg-white' : 'bg-emerald-950/50'
                  }`}
                >
                  <Text
                    className={`text-[10px] font-bold ${
                      demoPreview ? 'text-emerald-800' : 'text-emerald-100'
                    }`}
                  >
                    {demoPreview ? 'Mainnet Preview ON' : 'Preview Mainnet PnL'}
                  </Text>
                </Pressable>
              </View>

              {portfolioQuery.isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <View>
                    <Text className="text-4xl font-extrabold tracking-tight text-white">
                      {formatNgn(portfolioQuery.data?.totalValueNgn ?? 0)}
                    </Text>
                    <Text className="mt-1 text-xs text-emerald-100/90">
                      {formatUsd(portfolioQuery.data?.totalValueUsd ?? 0)} · $1 ≈{' '}
                      {formatNgn(portfolioQuery.data?.usdToNgn ?? rates?.usdToNgn ?? 0)}
                    </Text>
                  </View>

                  {/* CoinGecko Dec 2026 Solana Wallet PnL Strip */}
                  <View className="flex-row gap-2.5">
                    <View className="flex-1 rounded-2xl bg-black/20 p-3">
                      <Text className="text-[10px] font-semibold uppercase text-emerald-200">
                        Realized PnL
                      </Text>
                      <Text className="mt-0.5 text-sm font-bold text-white">
                        {formatNgn(portfolioQuery.data?.pnl.realizedPnlNgn ?? 0, { signed: true, compact: true })}
                      </Text>
                    </View>
                    <View className="flex-1 rounded-2xl bg-black/20 p-3">
                      <Text className="text-[10px] font-semibold uppercase text-emerald-200">
                        Unrealized PnL
                      </Text>
                      <Text className="mt-0.5 text-sm font-bold text-white">
                        {formatNgn(portfolioQuery.data?.pnl.unrealizedPnlNgn ?? 0, { signed: true, compact: true })}
                      </Text>
                    </View>
                  </View>
                </>
              )}

              {/* Quick Actions */}
              <View className="flex-row gap-2 pt-1">
                <Pressable
                  onPress={() => router.push('/pay')}
                  className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl bg-white py-3"
                >
                  <Ionicons name="qr-code" size={16} color="#047857" />
                  <Text className="text-xs font-bold text-emerald-800">Scan &amp; Pay</Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push('/markets')}
                  className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl bg-emerald-950/60 py-3"
                >
                  <Ionicons name="notifications" size={16} color="#FFFFFF" />
                  <Text className="text-xs font-bold text-white">Price Watch</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          {/* Wallet Holdings in Naira */}
          {account && portfolioQuery.data ? (
            <View className="gap-2.5">
              <Text className="text-sm font-bold text-neutral-900 dark:text-white">
                Your Assets in Naira
              </Text>
              {portfolioQuery.data.holdings.length === 0 ? (
                <View className="rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
                  <Text className="text-xs text-neutral-500">
                    No holdings found on {portfolioQuery.data.cluster}. Tap &ldquo;Preview Mainnet PnL&rdquo; above to inspect live CoinGecko Solana wallet data.
                  </Text>
                </View>
              ) : (
                portfolioQuery.data.holdings.slice(0, 8).map((h) => (
                  <Pressable
                    key={`${h.mint}-${h.symbol}`}
                    onPress={() => router.push({ pathname: '/pay/token/[mint]', params: { mint: h.mint } })}
                    className="flex-row items-center justify-between rounded-2xl border border-neutral-200 bg-white p-3.5 dark:border-neutral-800 dark:bg-neutral-900"
                  >
                    <View className="flex-row items-center gap-3">
                      <View className="h-10 w-10 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950">
                        <Text className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                          {h.symbol.slice(0, 4)}
                        </Text>
                      </View>
                      <View>
                        <Text className="text-sm font-bold text-neutral-900 dark:text-white">{h.symbol}</Text>
                        <Text className="text-xs text-neutral-500 dark:text-neutral-400">
                          {formatTokenQty(h.balance)} · {formatNgn(h.priceNgn)}
                        </Text>
                      </View>
                    </View>
                    <View className="items-end">
                      <Text className="text-sm font-bold text-neutral-900 dark:text-white">
                        {formatNgn(h.valueNgn)}
                      </Text>
                      <Text className="text-[11px] text-neutral-500">{formatUsd(h.valueUsd)}</Text>
                    </View>
                  </Pressable>
                ))
              )}
            </View>
          ) : null}
        </>
      ) : (
        /* MERCHANT MODE DASHBOARD */
        <>
          <View className="gap-4 rounded-3xl bg-neutral-900 p-5 dark:border dark:border-neutral-800">
            <View className="flex-row items-center justify-between">
              <Text className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Merchant Naira Insights
              </Text>
              <Text className="text-xs text-neutral-400">
                {profileQuery.data?.profile.businessName || 'Owoda Merchant'}
              </Text>
            </View>

            {!account ? (
              <Text className="text-sm text-neutral-300">
                Connect your receiving wallet to create ₦ invoices and track live merchant sales.
              </Text>
            ) : merchantQuery.isLoading ? (
              <ActivityIndicator color="#10B981" />
            ) : (
              <>
                <View>
                  <Text className="text-xs text-neutral-400">Total Sales Received (at Receipt Rate)</Text>
                  <Text className="mt-0.5 text-4xl font-extrabold text-white">
                    {formatNgn(merchantQuery.data?.summary.totalRevenueAtReceiptNgn ?? 0)}
                  </Text>
                </View>

                <View className="flex-row gap-2.5">
                  <View className="flex-1 rounded-2xl bg-white/5 p-3">
                    <Text className="text-[10px] uppercase text-neutral-400">Current Crypto Value</Text>
                    <Text className="mt-0.5 text-sm font-bold text-white">
                      {formatNgn(merchantQuery.data?.summary.currentValueOfReceivedCryptoNgn ?? 0)}
                    </Text>
                  </View>
                  <View className="flex-1 rounded-2xl bg-white/5 p-3">
                    <Text className="text-[10px] uppercase text-neutral-400">Holding FX Delta</Text>
                    <Text
                      className={`mt-0.5 text-sm font-bold ${
                        (merchantQuery.data?.summary.holdingValueDeltaNgn ?? 0) >= 0
                          ? 'text-emerald-400'
                          : 'text-red-400'
                      }`}
                    >
                      {formatNgn(merchantQuery.data?.summary.holdingValueDeltaNgn ?? 0, { signed: true })}
                    </Text>
                  </View>
                </View>

                <View className="flex-row gap-2.5">
                  <View className="flex-1 rounded-xl bg-white/5 px-3 py-2">
                    <Text className="text-[10px] text-neutral-400">Today</Text>
                    <Text className="text-xs font-bold text-white">
                      {formatNgn(merchantQuery.data?.summary.revenueTodayNgn ?? 0)}
                    </Text>
                  </View>
                  <View className="flex-1 rounded-xl bg-white/5 px-3 py-2">
                    <Text className="text-[10px] text-neutral-400">Paid</Text>
                    <Text className="text-xs font-bold text-emerald-400">
                      {merchantQuery.data?.summary.paidCount ?? 0}
                    </Text>
                  </View>
                  <View className="flex-1 rounded-xl bg-white/5 px-3 py-2">
                    <Text className="text-[10px] text-neutral-400">Pending</Text>
                    <Text className="text-xs font-bold text-amber-400">
                      {merchantQuery.data?.summary.pendingCount ?? 0}
                    </Text>
                  </View>
                </View>

                <Pressable
                  onPress={() => router.push('/pay')}
                  className="flex-row items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5"
                >
                  <Ionicons name="add-circle" size={18} color="#FFFFFF" />
                  <Text className="text-sm font-bold text-white">Create ₦ Payment QR</Text>
                </Pressable>
              </>
            )}
          </View>

          {/* Recent Merchant Invoices */}
          {account && (merchantQuery.data?.recentInvoices.length ?? 0) > 0 ? (
            <View className="gap-2.5">
              <Text className="text-sm font-bold text-neutral-900 dark:text-white">
                Recent Customer Invoices
              </Text>
              {merchantQuery.data!.recentInvoices.slice(0, 8).map((inv) => (
                <Pressable
                  key={inv.id}
                  onPress={() => router.push({ pathname: '/pay/invoice/[id]', params: { id: inv.id } })}
                  className="flex-row items-center justify-between rounded-2xl border border-neutral-200 bg-white p-3.5 dark:border-neutral-800 dark:bg-neutral-900"
                >
                  <View>
                    <Text className="text-sm font-bold text-neutral-900 dark:text-white">
                      {formatNgn(inv.amountNgn)}
                    </Text>
                    <Text className="text-xs text-neutral-500">
                      {inv.tokenAmount} {inv.tokenSymbol} · {new Date(inv.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-2">
                    <View
                      className={`rounded-full px-2.5 py-1 ${
                        inv.status === 'PAID'
                          ? 'bg-emerald-100 dark:bg-emerald-950'
                          : inv.status === 'PENDING'
                            ? 'bg-amber-100 dark:bg-amber-950'
                            : 'bg-neutral-200 dark:bg-neutral-800'
                      }`}
                    >
                      <Text
                        className={`text-[10px] font-bold ${
                          inv.status === 'PAID'
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : inv.status === 'PENDING'
                              ? 'text-amber-700 dark:text-amber-300'
                              : 'text-neutral-600 dark:text-neutral-400'
                        }`}
                      >
                        {inv.status}
                      </Text>
                    </View>
                    {inv.status === 'PAID' && inv.payment ? (
                      <Pressable
                        onPress={() =>
                          void Share.share({
                            message: `Owoda Verified Receipt\nMerchant: ${inv.merchantName}\nAmount: ${formatNgn(inv.payment!.amountNgnAtReceipt)} (${inv.tokenAmount} ${inv.tokenSymbol})\nTx: ${inv.payment!.signature}`,
                          })
                        }
                      >
                        <Ionicons name="share-outline" size={18} color="#059669" />
                      </Pressable>
                    ) : null}
                  </View>
                </Pressable>
              ))}
            </View>
          ) : null}
        </>
      )}

      {/* Live Naira Market Pulse (SOL, USDC, SKR, BONK, JUP) */}
      <View className="gap-2.5">
        <View className="flex-row items-center justify-between">
          <Text className="text-sm font-bold text-neutral-900 dark:text-white">
            Live Naira Rates
          </Text>
          <Pressable onPress={() => router.push('/markets')}>
            <Text className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              See all →
            </Text>
          </Pressable>
        </View>

        {ratesQuery.isLoading ? (
          <ActivityIndicator color="#059669" />
        ) : (
          <View className="gap-2">
            {(rates?.tokens ?? []).map((t) => {
              const up = (t.change24hPct ?? 0) >= 0
              return (
                <Pressable
                  key={t.symbol}
                  onPress={() => router.push({ pathname: '/pay/token/[mint]', params: { mint: t.mainnetMint } })}
                  className="flex-row items-center justify-between rounded-2xl border border-neutral-200 bg-white px-3.5 py-3 dark:border-neutral-800 dark:bg-neutral-900"
                >
                  <View className="flex-row items-center gap-2.5">
                    <View className="h-9 w-9 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800">
                      <Text className="text-xs font-extrabold text-neutral-900 dark:text-white">
                        {t.symbol}
                      </Text>
                    </View>
                    <View>
                      <View className="flex-row items-center gap-1.5">
                        <Text className="text-sm font-bold text-neutral-900 dark:text-white">{t.name}</Text>
                        {t.isSeekerEcosystem ? (
                          <View className="rounded bg-emerald-100 px-1.5 py-0.5 dark:bg-emerald-950">
                            <Text className="text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                              SEEKER
                            </Text>
                          </View>
                        ) : null}
                      </View>
                      <Text className="text-[11px] text-neutral-500">{formatUsd(t.priceUsd)}</Text>
                    </View>
                  </View>
                  <View className="items-end">
                    <Text className="text-sm font-bold text-neutral-900 dark:text-white">
                      {formatNgn(t.priceNgn)}
                    </Text>
                    <Text className={`text-xs font-semibold ${up ? 'text-emerald-600' : 'text-red-500'}`}>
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
    </ScrollView>
  )
}
