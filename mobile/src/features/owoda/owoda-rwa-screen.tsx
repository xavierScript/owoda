import { useLocalSearchParams } from 'expo-router'
import { ScrollView, Text, View } from 'react-native'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { useRwaDetail } from './data-access/use-owoda-queries'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { NairaAmount } from './ui/naira-amount'
import { OWODA_COLORS, TABULAR_NUMS } from './ui/owoda-tokens'
import { SkeletonBox } from './ui/skeleton'
import { TokenAvatar } from './ui/token-avatar'
import { formatNgn, formatPct, formatUsd } from './util/format-ngn'

export function OwodaRwaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light

  const detailQuery = useRwaDetail(id)
  const rwa = detailQuery.data

  if (detailQuery.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.canvas, padding: 18, gap: 16 }}>
        <SkeletonBox width={200} height={36} radius={10} />
        <SkeletonBox width="100%" height={110} radius={16} />
        <SkeletonBox width="100%" height={180} radius={16} />
      </View>
    )
  }

  if (!rwa) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: palette.canvas,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <Text style={{ fontSize: 15, fontWeight: '700', color: palette.ink }}>
          Asset unavailable
        </Text>
      </View>
    )
  }

  const up = (rwa.change24hPct ?? 0) >= 0

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.canvas }}
      contentContainerStyle={{ padding: 18, gap: 18, paddingBottom: 36 }}
    >
      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
            <TokenAvatar symbol={rwa.symbol} logoUrl={rwa.logoUrl} size={44} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: palette.ink }} numberOfLines={1}>
                {rwa.name}
              </Text>
              <Text style={{ fontSize: 12, color: palette.muted, textTransform: 'uppercase' }}>
                {rwa.symbol} · Tokenized {rwa.assetType}
              </Text>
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
              {formatPct(rwa.change24hPct)}
            </Text>
          </View>
        </View>

        <View style={{ gap: 3 }}>
          <NairaAmount amount={rwa.priceNgn} size="xl" color={palette.ink} />
          <Text style={[TABULAR_NUMS, { fontSize: 13, color: palette.muted }]}>
            {formatUsd(rwa.priceUsd)} USD · $1 = {formatNgn(rwa.usdToNgn)}
          </Text>
        </View>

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
          <View style={{ flex: 1, paddingHorizontal: 14 }}>
            <Text style={{ fontSize: 10, fontWeight: '600', color: palette.muted, textTransform: 'uppercase' }}>
              Tokenized MCap
            </Text>
            <Text style={[TABULAR_NUMS, { fontSize: 13, fontWeight: '700', color: palette.ink, marginTop: 2 }]}>
              {formatNgn(rwa.marketCapNgn, { compact: true })}
            </Text>
          </View>
          <View
            style={{
              flex: 1,
              paddingHorizontal: 14,
              borderLeftWidth: 1,
              borderLeftColor: palette.hairline,
            }}
          >
            <Text style={{ fontSize: 10, fontWeight: '600', color: palette.muted, textTransform: 'uppercase' }}>
              24h Volume
            </Text>
            <Text style={[TABULAR_NUMS, { fontSize: 13, fontWeight: '700', color: palette.ink, marginTop: 2 }]}>
              {formatNgn(rwa.volume24hNgn, { compact: true })}
            </Text>
          </View>
        </View>
      </View>

      {rwa.description ? (
        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 18,
            padding: 16,
            borderWidth: 1,
            borderColor: palette.hairline,
            gap: 6,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: '700', color: palette.ink }}>About this RWA</Text>
          <Text style={{ fontSize: 13, lineHeight: 20, color: palette.muted }}>{rwa.description}</Text>
        </View>
      ) : null}

      {rwa.tokens.length > 0 ? (
        <View style={{ gap: 10 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>
            Issued Onchain Tokens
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
            {rwa.tokens.map((t, idx, arr) => (
              <View
                key={`${t.id}-${idx}`}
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
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>{t.name}</Text>
                  <Text style={{ fontSize: 11, color: palette.muted }}>
                    {t.symbol}
                    {t.issuer ? ` · ${t.issuer}` : ''}
                  </Text>
                </View>
                {t.platforms.solana ? (
                  <View
                    style={{
                      backgroundColor: palette.accentSoft,
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                      borderRadius: 999,
                    }}
                  >
                    <Text style={{ fontSize: 10, fontWeight: '700', color: palette.accent }}>
                      Solana
                    </Text>
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {rwa.tickers.length > 0 ? (
        <View style={{ gap: 10 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>
            Active Trading Venues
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
            {rwa.tickers.map((tk, idx, arr) => (
              <View
                key={`${tk.venue}-${tk.pair}-${idx}`}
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
                <View>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>{tk.venue}</Text>
                  <Text style={{ fontSize: 11, color: palette.muted }}>{tk.pair}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[TABULAR_NUMS, { fontSize: 13, fontWeight: '700', color: palette.ink }]}>
                    {formatNgn(tk.priceNgn)}
                  </Text>
                  <Text style={[TABULAR_NUMS, { fontSize: 11, color: palette.muted }]}>
                    Vol {formatNgn(tk.volume24hNgn, { compact: true })}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <CoinGeckoAttribution observedAt={rwa.observedAt} />
    </ScrollView>
  )
}
