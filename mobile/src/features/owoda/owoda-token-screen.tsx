import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Clipboard from 'expo-clipboard'
import * as Haptics from 'expo-haptics'
import { useLocalSearchParams } from 'expo-router'
import { useToast } from 'heroui-native/toast'
import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'

import { useTheme } from '@/features/shell/data-access/use-theme'
import {
  useCreatePriceAlert,
  useTokenIntelligence,
  useTokenOhlcv,
  useTokenRecentTrades,
  useTokenTopHolders,
} from './data-access/use-owoda-queries'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { NairaAmount } from './ui/naira-amount'
import { NgnSparkline } from './ui/ngn-sparkline'
import { OWODA_COLORS, PRESS_FEEDBACK, TABULAR_NUMS } from './ui/owoda-tokens'
import { ReturnBackHeader } from './ui/return-back-header'
import { SafetyVerdictCard } from './ui/safety-verdict-card'
import { SkeletonBox } from './ui/skeleton'
import { TokenAvatar } from './ui/token-avatar'
import { formatNgn, formatPct, formatUsd } from './util/format-ngn'

export function OwodaTokenScreen() {
  const { mint, from } = useLocalSearchParams<{ mint: string; from?: string }>()
  const { account } = useMobileWallet()
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const { toast } = useToast()

  const [range, setRange] = useState<'1h' | '24h' | '7d'>('24h')
  const [showHolders, setShowHolders] = useState(false)

  const intelQuery = useTokenIntelligence(mint)
  const ohlcvQuery = useTokenOhlcv(mint, range)
  const holdersQuery = useTokenTopHolders(mint)
  const tradesQuery = useTokenRecentTrades(mint)
  const createAlert = useCreatePriceAlert()

  const intel = intelQuery.data

  async function handleQuickAlert(conditionType: 'PRICE_NGN_BELOW' | 'LIQUIDITY_DROP_PCT') {
    if (!account || !intel) {
      toast.show({
        label: 'Connect wallet first',
        description: 'Connect your Solana wallet to save Price Watch alerts.',
        variant: 'warning',
        placement: 'bottom',
      })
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
      toast.show({
        label: 'Price Watch saved',
        description:
          conditionType === 'PRICE_NGN_BELOW'
            ? `Alert armed if ${intel.symbol} dips below ${formatNgn(threshold)}.`
            : `Liquidity Guard armed for a 15%+ drop on ${intel.symbol}.`,
        variant: 'success',
        placement: 'bottom',
      })
    } catch (err) {
      toast.show({
        label: 'Could not save alert',
        description: err instanceof Error ? err.message : String(err),
        variant: 'danger',
        placement: 'bottom',
      })
    }
  }

  if (intelQuery.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.canvas, padding: 18, gap: 16 }}>
        <ReturnBackHeader from={from} title="Token Intelligence" />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <SkeletonBox width={44} height={44} radius={22} />
          <View style={{ gap: 6 }}>
            <SkeletonBox width={140} height={18} />
            <SkeletonBox width={100} height={12} />
          </View>
        </View>
        <SkeletonBox width={200} height={40} radius={10} />
        <SkeletonBox width="100%" height={180} radius={18} />
        <SkeletonBox width="100%" height={160} radius={18} />
      </View>
    )
  }

  if (!intel) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: palette.canvas,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 28,
          gap: 8,
        }}
      >
        <ReturnBackHeader from={from} title="Token Intelligence" />
        <Text style={{ fontSize: 16, fontWeight: '700', color: palette.ink }}>Token not found</Text>
        <Text style={{ fontSize: 13, color: palette.muted, textAlign: 'center' }}>
          CoinGecko has no indexed Solana market data for this contract address yet.
        </Text>
      </View>
    )
  }

  const up = (intel.change24hPct ?? 0) >= 0
  const top10Pct = intel.holderDistribution?.top_10
    ? Number(intel.holderDistribution.top_10)
    : null

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.canvas }}
      contentContainerStyle={{ padding: 18, gap: 18, paddingBottom: 36 }}
    >
      <ReturnBackHeader from={from} title="Token Intelligence" />
      {/* Asset Identity & Hero NGN Price */}
      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
            <TokenAvatar symbol={intel.symbol} logoUrl={intel.logoUrl} size={44} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: palette.ink }} numberOfLines={1}>
                {intel.name}{' '}
                <Text style={{ fontWeight: '600', color: palette.muted }}>{intel.symbol}</Text>
              </Text>
              <Pressable
                onPress={async () => {
                  await Clipboard.setStringAsync(intel.mint)
                  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
                  toast.show({
                    label: 'Token address copied',
                    description: `${intel.symbol} address copied to clipboard.`,
                    variant: 'success',
                    placement: 'bottom',
                  })
                }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 }}
              >
                <Text style={{ fontFamily: 'monospace', fontSize: 11, color: palette.muted }}>
                  {intel.mint.slice(0, 8)}...{intel.mint.slice(-6)}
                </Text>
                <Ionicons name="copy-outline" size={12} color={palette.muted} />
              </Pressable>
            </View>
          </View>

          <View
            style={{
              backgroundColor: up ? palette.accentSoft : palette.dangerSoft,
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 999,
            }}
          >
            <Text
              style={[
                TABULAR_NUMS,
                { fontSize: 12, fontWeight: '700', color: up ? palette.positive : palette.danger },
              ]}
            >
              {formatPct(intel.change24hPct)}
            </Text>
          </View>
        </View>

        <View style={{ gap: 3 }}>
          <NairaAmount amount={intel.priceNgn} size="xl" color={palette.ink} />
          <Text style={[TABULAR_NUMS, { fontSize: 13, color: palette.muted }]}>
            {formatUsd(intel.priceUsd)} USD · $1 = {formatNgn(intel.usdToNgn)}
          </Text>
        </View>

        {/* Clean 3-Stat Hairline Strip */}
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: palette.surface,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: palette.hairline,
            paddingVertical: 12,
          }}
        >
          <MetricCell label="Liquidity" value={formatNgn(intel.liquidityNgn, { compact: true })} palette={palette} />
          <MetricCell
            label="24h Volume"
            value={formatNgn(intel.volume24hNgn, { compact: true })}
            palette={palette}
            borderLeft
          />
          <MetricCell
            label="Holders"
            value={intel.holdersCount ? intel.holdersCount.toLocaleString() : '—'}
            palette={palette}
            borderLeft
          />
        </View>
      </View>

      {/* NGN OHLCV Chart + Timeframe Switcher */}
      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>Naira Price Chart</Text>
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: palette.subtle,
              borderRadius: 999,
              padding: 3,
            }}
          >
            {(['1h', '24h', '7d'] as const).map((r) => (
              <Pressable
                key={r}
                onPress={() => {
                  setRange(r)
                }}
                style={{
                  paddingHorizontal: 11,
                  paddingVertical: 4,
                  borderRadius: 999,
                  backgroundColor: range === r ? palette.surface : 'transparent',
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: range === r ? '700' : '500',
                    color: range === r ? palette.ink : palette.muted,
                    textTransform: 'uppercase',
                  }}
                >
                  {r}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {ohlcvQuery.isLoading ? (
          <SkeletonBox width="100%" height={190} radius={18} />
        ) : (
          <NgnSparkline candles={ohlcvQuery.data?.candles ?? []} />
        )}
      </View>

      {/* Full CoinGecko Security Audit Card */}
      <SafetyVerdictCard
        safety={intel.safety}
        securityMeta={intel.security}
        top10Pct={top10Pct}
      />

      {/* 1-Tap Watch Actions */}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Pressable
          disabled={createAlert.isPending}
          onPress={() => void handleQuickAlert('PRICE_NGN_BELOW')}
          style={({ pressed }) => [
            {
              flex: 1,
              backgroundColor: palette.accent,
              borderRadius: 14,
              paddingVertical: 14,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            },
            pressed && PRESS_FEEDBACK,
          ]}
        >
          <Ionicons name="notifications-outline" size={16} color="#FFFFFF" />
          <Text style={{ fontSize: 13, fontWeight: '700', color: '#FFFFFF' }}>Set -5% NGN Alert</Text>
        </Pressable>
        <Pressable
          disabled={createAlert.isPending}
          onPress={() => void handleQuickAlert('LIQUIDITY_DROP_PCT')}
          style={({ pressed }) => [
            {
              flex: 1,
              backgroundColor: palette.surface,
              borderWidth: 1,
              borderColor: palette.hairline,
              borderRadius: 14,
              paddingVertical: 14,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            },
            pressed && PRESS_FEEDBACK,
          ]}
        >
          <Ionicons name="water-outline" size={16} color={palette.ink} />
          <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>Liquidity Guard</Text>
        </Pressable>
      </View>

      {/* Live Buy vs Sell Trade Tape (in NGN) */}
      {(tradesQuery.data?.trades.length ?? 0) > 0 ? (
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>
              Recent Buy &amp; Sell Activity
            </Text>
            <Text style={[TABULAR_NUMS, { fontSize: 11, fontWeight: '600', color: palette.muted }]}>
              {tradesQuery.data!.buyCount} buys · {tradesQuery.data!.sellCount} sells
            </Text>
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
            {/* Buy vs Sell Pressure Bar */}
            <View style={{ padding: 14, gap: 6, borderBottomWidth: 1, borderBottomColor: palette.hairline }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={[TABULAR_NUMS, { fontSize: 11, fontWeight: '700', color: palette.positive }]}>
                  Buys {Math.round(tradesQuery.data!.buySharePct)}% (
                  {formatNgn(tradesQuery.data!.buyVolumeNgn, { compact: true })})
                </Text>
                <Text style={[TABULAR_NUMS, { fontSize: 11, fontWeight: '700', color: palette.danger }]}>
                  Sells {Math.round(100 - tradesQuery.data!.buySharePct)}% (
                  {formatNgn(tradesQuery.data!.sellVolumeNgn, { compact: true })})
                </Text>
              </View>
              <View
                style={{
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: palette.dangerSoft,
                  overflow: 'hidden',
                  flexDirection: 'row',
                }}
              >
                <View
                  style={{
                    width: `${Math.min(100, Math.max(4, tradesQuery.data!.buySharePct))}%`,
                    backgroundColor: palette.positive,
                  }}
                />
              </View>
            </View>

            {tradesQuery.data!.trades.slice(0, 6).map((tr, idx, arr) => {
              const isBuy = tr.kind === 'buy'
              return (
                <View
                  key={tr.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingHorizontal: 14,
                    paddingVertical: 11,
                    borderBottomWidth: idx === arr.length - 1 ? 0 : 1,
                    borderBottomColor: palette.hairline,
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View
                      style={{
                        backgroundColor: isBuy ? palette.accentSoft : palette.dangerSoft,
                        paddingHorizontal: 7,
                        paddingVertical: 2,
                        borderRadius: 6,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 10,
                          fontWeight: '700',
                          color: isBuy ? palette.positive : palette.danger,
                          textTransform: 'uppercase',
                        }}
                      >
                        {tr.kind}
                      </Text>
                    </View>
                    <Text style={{ fontFamily: 'monospace', fontSize: 11, color: palette.muted }}>
                      {tr.wallet ? `${tr.wallet.slice(0, 4)}...${tr.wallet.slice(-4)}` : 'DEX'}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[TABULAR_NUMS, { fontSize: 12, fontWeight: '700', color: palette.ink }]}>
                      {formatNgn(tr.volumeNgn)}
                    </Text>
                    <Text style={{ fontSize: 10, color: palette.muted }}>
                      {new Date(tr.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                </View>
              )
            })}
          </View>
        </View>
      ) : null}

      {/* Top 10 Whale Holders Breakdown (Collapsible) */}
      {(holdersQuery.data?.holders.length ?? 0) > 0 ? (
        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 18,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          <Pressable
            onPress={() => setShowHolders((v) => !v)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 16,
              paddingVertical: 14,
            }}
          >
            <View>
              <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>
                Top 10 Token Holders
              </Text>
              <Text style={{ fontSize: 11, color: palette.muted }}>
                Inspect largest wallets &amp; supply concentration in ₦
              </Text>
            </View>
            <Ionicons
              name={showHolders ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={palette.muted}
            />
          </Pressable>

          {showHolders ? (
            <View style={{ borderTopWidth: 1, borderTopColor: palette.hairline }}>
              {holdersQuery.data!.holders.map((h, idx, arr) => (
                <View
                  key={`${h.address}-${h.rank}`}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingHorizontal: 16,
                    paddingVertical: 11,
                    borderBottomWidth: idx === arr.length - 1 ? 0 : 1,
                    borderBottomColor: palette.hairline,
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, paddingRight: 8 }}>
                    <Text style={[TABULAR_NUMS, { fontSize: 11, fontWeight: '700', color: palette.muted, width: 20 }]}>
                      #{h.rank}
                    </Text>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 12, fontWeight: '600', color: palette.ink }} numberOfLines={1}>
                        {h.label || `${h.address.slice(0, 6)}...${h.address.slice(-4)}`}
                      </Text>
                      {h.label ? (
                        <Text style={{ fontFamily: 'monospace', fontSize: 10, color: palette.muted }}>
                          {h.address.slice(0, 6)}...{h.address.slice(-4)}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[TABULAR_NUMS, { fontSize: 12, fontWeight: '700', color: palette.ink }]}>
                      {h.percentage.toFixed(2)}%
                    </Text>
                    <Text style={[TABULAR_NUMS, { fontSize: 10, color: palette.muted }]}>
                      {formatNgn(h.valueNgn, { compact: true })}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      {/* Top Solana DEX Pools Table */}
      {intel.topPools.length > 0 ? (
        <View style={{ gap: 10 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>
            Top Solana Liquidity Pools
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
            {intel.topPools.slice(0, 4).map((pool, idx, arr) => (
              <View
                key={pool.address}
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
                <Text style={{ fontSize: 13, fontWeight: '600', color: palette.ink }} numberOfLines={1}>
                  {pool.name}
                </Text>
                <Text style={[TABULAR_NUMS, { fontSize: 12, fontWeight: '700', color: palette.accent }]}>
                  {formatNgn(pool.reserveNgn, { compact: true })} Liquidity
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <CoinGeckoAttribution observedAt={intel.observedAt} />
    </ScrollView>
  )
}

function MetricCell({
  label,
  value,
  palette,
  borderLeft = false,
}: {
  label: string
  value: string
  palette: (typeof OWODA_COLORS)['light'] | (typeof OWODA_COLORS)['dark']
  borderLeft?: boolean
}) {
  return (
    <View
      style={{
        flex: 1,
        paddingHorizontal: 12,
        borderLeftWidth: borderLeft ? 1 : 0,
        borderLeftColor: palette.hairline,
      }}
    >
      <Text style={{ fontSize: 10, fontWeight: '600', color: palette.muted, textTransform: 'uppercase' }}>
        {label}
      </Text>
      <Text style={[TABULAR_NUMS, { fontSize: 13, fontWeight: '700', color: palette.ink, marginTop: 2 }]}>
        {value}
      </Text>
    </View>
  )
}
