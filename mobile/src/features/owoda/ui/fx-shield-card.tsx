import Ionicons from '@expo/vector-icons/Ionicons'
import * as Haptics from 'expo-haptics'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { useFxShield } from '../data-access/use-owoda-queries'
import { formatNgn, formatPct } from '../util/format-ngn'
import { NairaAmount } from './naira-amount'
import { OWODA_COLORS, TABULAR_NUMS } from './owoda-tokens'
import { SkeletonBox } from './skeleton'

const DAY_OPTIONS: { days: 30 | 90 | 365; label: string }[] = [
  { days: 30, label: '30D' },
  { days: 90, label: '90D' },
  { days: 365, label: '1Y' },
]

const BASE_NGN_OPTIONS = [
  { amount: 100_000, label: '₦100k' },
  { amount: 500_000, label: '₦500k' },
  { amount: 1_000_000, label: '₦1M' },
]

function MiniSparkline({
  values,
  color,
  width = 58,
  height = 24,
}: {
  values: number[]
  color: string
  width?: number
  height?: number
}) {
  if (!values || values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const pad = 2
  const d = values
    .map((val, idx) => {
      const x = (idx / (values.length - 1)) * width
      const y = height - pad - ((val - min) / span) * (height - pad * 2)
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
    })
    .join(' ')

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <Path d={d} fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

export function FxShieldCard() {
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light

  const [days, setDays] = useState<30 | 90 | 365>(90)
  const [baseNgn, setBaseNgn] = useState<number>(500_000)

  const shieldQuery = useFxShield(days, baseNgn)

  return (
    <View
      style={{
        backgroundColor: palette.surface,
        borderRadius: 20,
        padding: 16,
        gap: 14,
        borderWidth: 1,
        borderColor: palette.hairline,
      }}
    >
      {/* Header + Timeframe Toggle */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <View style={{ flex: 1, gap: 3 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="shield-checkmark-outline" size={15} color={palette.accent} />
            <Text style={{ fontSize: 14, fontWeight: '800', color: palette.ink }}>
              Naira FX Shield
            </Text>
          </View>
          <Text style={{ fontSize: 11, color: palette.muted, lineHeight: 16 }}>
            What {formatNgn(baseNgn, { compact: true })} saved {days} days ago would be worth today
          </Text>
        </View>

        <View
          style={{
            flexDirection: 'row',
            backgroundColor: palette.subtle,
            borderRadius: 999,
            padding: 3,
          }}
        >
          {DAY_OPTIONS.map((opt) => {
            const active = days === opt.days
            return (
              <Pressable
                key={opt.days}
                onPress={() => {
                  void Haptics.selectionAsync()
                  setDays(opt.days)
                }}
                style={{
                  paddingHorizontal: 9,
                  paddingVertical: 4,
                  borderRadius: 999,
                  backgroundColor: active ? palette.surface : 'transparent',
                }}
              >
                <Text
                  style={[
                    TABULAR_NUMS,
                    {
                      fontSize: 11,
                      fontWeight: active ? '700' : '500',
                      color: active ? palette.ink : palette.muted,
                    },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </View>

      {/* Base Naira Presets */}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {BASE_NGN_OPTIONS.map((opt) => {
          const active = baseNgn === opt.amount
          return (
            <Pressable
              key={opt.amount}
              onPress={() => {
                void Haptics.selectionAsync()
                setBaseNgn(opt.amount)
              }}
              style={{
                flex: 1,
                paddingVertical: 6,
                borderRadius: 10,
                alignItems: 'center',
                backgroundColor: active ? palette.accentSoft : palette.subtle,
                borderWidth: 1,
                borderColor: active ? palette.accent : 'transparent',
              }}
            >
              <Text
                style={[
                  TABULAR_NUMS,
                  {
                    fontSize: 12,
                    fontWeight: active ? '700' : '600',
                    color: active ? palette.accent : palette.muted,
                  },
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          )
        })}
      </View>

      {/* Asset Comparison Rows */}
      {shieldQuery.isLoading ? (
        <View style={{ gap: 10 }}>
          <SkeletonBox width="100%" height={48} radius={12} />
          <SkeletonBox width="100%" height={48} radius={12} />
          <SkeletonBox width="100%" height={48} radius={12} />
        </View>
      ) : shieldQuery.isError || !shieldQuery.data ? (
        <View
          style={{
            backgroundColor: palette.subtle,
            borderRadius: 12,
            padding: 12,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Text style={{ fontSize: 12, color: palette.muted, flex: 1 }}>
            Historical NGN comparison temporarily unavailable.
          </Text>
          <Pressable onPress={() => void shieldQuery.refetch()} style={{ paddingLeft: 10 }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: palette.accent }}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <View
          style={{
            backgroundColor: palette.canvas,
            borderRadius: 14,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          {shieldQuery.data.assets.map((asset, idx, arr) => {
            const positive = asset.deltaNgn >= 0
            const tone = positive ? palette.positive : palette.danger
            return (
              <View
                key={asset.coingeckoId}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingHorizontal: 13,
                  paddingVertical: 11,
                  borderBottomWidth: idx === arr.length - 1 ? 0 : 1,
                  borderBottomColor: palette.hairline,
                  gap: 8,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>
                    {asset.symbol}
                  </Text>
                  <Text style={{ fontSize: 11, color: palette.muted }} numberOfLines={1}>
                    {asset.tagline}
                  </Text>
                </View>

                <MiniSparkline values={asset.sparklineNgn} color={tone} />

                <View style={{ alignItems: 'flex-end', minWidth: 108 }}>
                  <NairaAmount amount={asset.endValueNgn} size="sm" color={palette.ink} align="right" />
                  <Text style={[TABULAR_NUMS, { fontSize: 11, fontWeight: '700', color: tone, marginTop: 1 }]}>
                    {formatNgn(asset.deltaNgn, { signed: true, compact: true })} ({formatPct(asset.changePct)})
                  </Text>
                </View>
              </View>
            )
          })}
        </View>
      )}

      {/* Honest Disclaimer + CoinGecko Source */}
      <Text style={{ fontSize: 10, color: palette.muted, lineHeight: 14 }}>
        {shieldQuery.data?.disclaimer ??
          'Historical market data powered by CoinGecko. Past performance does not guarantee future results and is not financial advice.'}
      </Text>
    </View>
  )
}
