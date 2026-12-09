import Ionicons from '@expo/vector-icons/Ionicons'
import { useMemo } from 'react'
import { Text, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'

import { useTheme } from '@/features/shell/data-access/use-theme'
import type { MerchantDailySalesPoint, MerchantInsightsResponse } from '../data-access/owoda-api'
import { formatNgn } from '../util/format-ngn'
import { OWODA_COLORS, TABULAR_NUMS, cardElevation } from './owoda-tokens'
import { SkeletonBox } from './skeleton'

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function buildFallbackDaily7d(insights: MerchantInsightsResponse | undefined): MerchantDailySalesPoint[] {
  const now = Date.now()
  const buckets = new Map<string, MerchantDailySalesPoint>()
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now - offset * 24 * 60 * 60_000)
    const key = d.toISOString().slice(0, 10)
    buckets.set(key, {
      date: key,
      label: DAY_LABELS[d.getUTCDay()],
      revenueNgn: 0,
      paidCount: 0,
    })
  }

  for (const inv of insights?.recentInvoices ?? []) {
    if (inv.status !== 'PAID' || !inv.payment) continue
    const key = inv.payment.verifiedAt.slice(0, 10)
    const bucket = buckets.get(key)
    if (bucket) {
      bucket.revenueNgn += inv.payment.amountNgnAtReceipt
      bucket.paidCount += 1
    }
  }

  return Array.from(buckets.values())
}

export function MerchantAnalyticsCard({
  insights,
  isLoading,
  hideBalances,
  sgtVerified,
}: {
  insights: MerchantInsightsResponse | undefined
  isLoading: boolean
  hideBalances: boolean
  sgtVerified: boolean
}) {
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light

  const daily7d = useMemo(
    () => (insights?.daily7d && insights.daily7d.length > 0 ? insights.daily7d : buildFallbackDaily7d(insights)),
    [insights],
  )

  const summary = insights?.summary
  const paidCount = summary?.paidCount ?? 0
  const totalInvoices = summary?.totalInvoices ?? 0
  const conversionRatePct =
    summary?.conversionRatePct ?? (totalInvoices > 0 ? Math.round((paidCount / totalInvoices) * 100) : 0)
  const revenue7dNgn = summary?.revenue7dNgn ?? 0
  const totalReceiptNgn = summary?.totalRevenueAtReceiptNgn ?? 0
  const netRevenueNgn = summary?.netRevenueAtReceiptNgn ?? totalReceiptNgn
  const feesNgn = summary?.estimatedFeesNgn ?? 0
  const holdingDeltaNgn = summary?.holdingValueDeltaNgn ?? 0
  const feeWaived = Boolean(insights?.feeSchedule?.sgtWaived || sgtVerified)

  const maxDailyNgn = Math.max(...daily7d.map((d) => d.revenueNgn), 1)
  const hasAnySales = paidCount > 0 || revenue7dNgn > 0
  const assets = (insights?.assetBreakdown ?? []).slice(0, 4)
  const assetTotalNgn = Math.max(
    assets.reduce((acc, a) => acc + a.totalNgn, 0),
    1,
  )

  return (
    <Animated.View
      entering={FadeInDown.duration(260)}
      style={[
        {
          backgroundColor: palette.surface,
          borderRadius: 20,
          padding: 18,
          gap: 16,
          borderWidth: 1,
          borderColor: palette.hairline,
        },
        cardElevation(isDark),
      ]}
    >
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <View style={{ gap: 2 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>Sales Analytics</Text>
          <Text style={[TABULAR_NUMS, { fontSize: 11, color: palette.muted }]}>
            7-day sales:{' '}
            <Text style={{ fontWeight: '700', color: palette.ink }}>
              {hideBalances ? '₦ •••••' : formatNgn(revenue7dNgn, { compact: true })}
            </Text>
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
            backgroundColor: palette.accentSoft,
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: 999,
          }}
        >
          <Ionicons name="stats-chart" size={12} color={palette.accent} />
          <Text style={[TABULAR_NUMS, { fontSize: 11, fontWeight: '700', color: palette.accent }]}>
            {totalInvoices > 0 ? `${conversionRatePct}% paid` : 'Ready'}
          </Text>
        </View>
      </View>

      {isLoading ? (
        <View style={{ gap: 10 }}>
          <SkeletonBox width="100%" height={78} radius={12} />
          <SkeletonBox width="100%" height={36} radius={10} />
        </View>
      ) : (
        <>
          {/* 7-Day Mini Bar Chart */}
          <View
            style={{
              backgroundColor: palette.subtle,
              borderRadius: 14,
              paddingHorizontal: 12,
              paddingTop: 14,
              paddingBottom: 10,
              gap: 8,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                height: 76,
                gap: 6,
              }}
            >
              {daily7d.map((day, idx) => {
                const isToday = idx === daily7d.length - 1
                const ratio = day.revenueNgn > 0 ? Math.max(0.16, day.revenueNgn / maxDailyNgn) : 0
                const barHeight = day.revenueNgn > 0 ? Math.round(ratio * 58) : 5
                return (
                  <View key={day.date} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
                    {day.revenueNgn > 0 && !hideBalances ? (
                      <Text
                        numberOfLines={1}
                        style={[
                          TABULAR_NUMS,
                          {
                            fontSize: 9,
                            fontWeight: '700',
                            color: isToday ? palette.accent : palette.muted,
                          },
                        ]}
                      >
                        {formatNgn(day.revenueNgn, { compact: true })}
                      </Text>
                    ) : null}
                    <View
                      style={{
                        width: '72%',
                        maxWidth: 28,
                        height: barHeight,
                        borderRadius: 6,
                        backgroundColor:
                          day.revenueNgn === 0
                            ? palette.hairline
                            : isToday
                              ? palette.accent
                              : isDark
                                ? 'rgba(52, 211, 153, 0.45)'
                                : 'rgba(5, 150, 105, 0.35)',
                      }}
                    />
                  </View>
                )
              })}
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 6 }}>
              {daily7d.map((day, idx) => {
                const isToday = idx === daily7d.length - 1
                return (
                  <Text
                    key={day.date}
                    style={{
                      flex: 1,
                      textAlign: 'center',
                      fontSize: 10,
                      fontWeight: isToday ? '700' : '500',
                      color: isToday ? palette.ink : palette.muted,
                    }}
                  >
                    {isToday ? 'Today' : day.label}
                  </Text>
                )
              })}
            </View>
          </View>

          {/* Payment Mix by Token */}
          {assets.length > 0 ? (
            <View style={{ gap: 8 }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: palette.muted, textTransform: 'uppercase', letterSpacing: 0.4 }}>
                Payment Mix by Token
              </Text>
              <View style={{ gap: 8 }}>
                {assets.map((asset) => {
                  const sharePct = Math.round((asset.totalNgn / assetTotalNgn) * 100)
                  return (
                    <View key={asset.symbol} style={{ gap: 4 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Text style={{ fontSize: 12, fontWeight: '700', color: palette.ink }}>
                          {asset.symbol}{' '}
                          <Text style={{ fontWeight: '500', color: palette.muted }}>
                            · {asset.count} {asset.count === 1 ? 'sale' : 'sales'} ({sharePct}%)
                          </Text>
                        </Text>
                        <Text style={[TABULAR_NUMS, { fontSize: 12, fontWeight: '700', color: palette.ink }]}>
                          {hideBalances ? '₦ ••••' : formatNgn(asset.totalNgn, { compact: true })}
                        </Text>
                      </View>
                      <View
                        style={{
                          height: 6,
                          borderRadius: 999,
                          backgroundColor: palette.subtle,
                          overflow: 'hidden',
                        }}
                      >
                        <View
                          style={{
                            width: `${Math.max(8, sharePct)}%`,
                            height: '100%',
                            borderRadius: 999,
                            backgroundColor: palette.accent,
                          }}
                        />
                      </View>
                    </View>
                  )
                })}
              </View>
            </View>
          ) : (
            <Text style={{ fontSize: 12, lineHeight: 17, color: palette.muted }}>
              Your 7-day sales trend, top payment tokens, and Naira value change appear here automatically as customers pay your QR invoices.
            </Text>
          )}

          {/* Net Take-Home & Live CoinGecko Value Shift */}
          {hasAnySales ? (
            <View
              style={{
                borderTopWidth: 1,
                borderTopColor: palette.hairline,
                paddingTop: 12,
                gap: 8,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ gap: 1 }}>
                  <Text style={{ fontSize: 11, color: palette.muted }}>Net Take-Home</Text>
                  <Text style={[TABULAR_NUMS, { fontSize: 14, fontWeight: '700', color: palette.ink }]}>
                    {hideBalances ? '₦ •••••' : formatNgn(netRevenueNgn)}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 1 }}>
                  <Text style={{ fontSize: 11, color: palette.muted }}>
                    {feeWaived ? 'Seeker POS Fee' : 'Est. POS Fees'}
                  </Text>
                  <Text
                    style={[
                      TABULAR_NUMS,
                      {
                        fontSize: 13,
                        fontWeight: '700',
                        color: feeWaived ? palette.positive : palette.muted,
                      },
                    ]}
                  >
                    {feeWaived ? '₦0 (Waived)' : hideBalances ? '₦ •••' : formatNgn(feesNgn)}
                  </Text>
                </View>
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  backgroundColor: palette.subtle,
                  borderRadius: 10,
                  paddingHorizontal: 10,
                  paddingVertical: 8,
                }}
              >
                <Ionicons
                  name={holdingDeltaNgn >= 0 ? 'trending-up' : 'trending-down'}
                  size={14}
                  color={holdingDeltaNgn >= 0 ? palette.positive : palette.danger}
                />
                <Text style={{ flex: 1, fontSize: 11, lineHeight: 16, color: palette.muted }}>
                  {hideBalances ? (
                    'Live CoinGecko Naira shift hidden.'
                  ) : Math.abs(holdingDeltaNgn) < 1 ? (
                    'Held crypto sales are currently flat vs. receipt-time Naira.'
                  ) : (
                    <>
                      Holding crypto payments is{' '}
                      <Text
                        style={[
                          TABULAR_NUMS,
                          { fontWeight: '700', color: holdingDeltaNgn >= 0 ? palette.positive : palette.danger },
                        ]}
                      >
                        {formatNgn(holdingDeltaNgn, { signed: true, compact: true })}
                      </Text>{' '}
                      vs. receipt-time Naira.
                    </>
                  )}
                </Text>
              </View>
            </View>
          ) : null}
        </>
      )}
    </Animated.View>
  )
}
