import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { useTheme } from '@/features/shell/data-access/use-theme'
import type { SafetyCheckResult } from '../data-access/owoda-api'
import { OWODA_COLORS, TABULAR_NUMS } from './owoda-tokens'

export function SafetyVerdictCard({
  safety,
  compact = false,
  securityMeta,
  top10Pct,
}: {
  safety: SafetyCheckResult
  compact?: boolean
  securityMeta?: {
    gtVerified: boolean
    gtScore: number | null
    mintAuthority: string
    freezeAuthority: string
    buys24h: number
    sells24h: number
  }
  top10Pct?: number | null
}) {
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  // In compact checkout mode, stay collapsed for SAFE tokens so the Pay CTA stays above the fold;
  // auto-expand whenever CoinGecko flags CAUTION or HIGH_RISK!
  const [expanded, setExpanded] = useState(!compact || safety.verdict !== 'SAFE')

  const tone =
    safety.verdict === 'SAFE'
      ? {
          color: palette.positive,
          soft: palette.accentSoft,
          label: 'Safe',
          icon: 'shield-checkmark' as const,
        }
      : safety.verdict === 'CAUTION'
        ? {
            color: palette.caution,
            soft: palette.cautionSoft,
            label: 'Caution',
            icon: 'warning' as const,
          }
        : {
            color: palette.danger,
            soft: palette.dangerSoft,
            label: 'High Risk',
            icon: 'alert-circle' as const,
          }

  const passTags = safety.flags
    .slice(0, 2)
    .map((f) => f.label.replace(/\s*\(.*?\)/g, ''))
    .join(' · ')

  return (
    <View
      style={{
        backgroundColor: palette.surface,
        borderRadius: 18,
        overflow: 'hidden',
        borderWidth: safety.verdict === 'SAFE' ? 1 : 1.5,
        borderColor: safety.verdict === 'SAFE' ? palette.hairline : tone.color,
      }}
    >
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 16,
          paddingVertical: 14,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, paddingRight: 8 }}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: tone.soft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name={tone.icon} size={17} color={tone.color} />
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>
                {tone.label}
              </Text>
              <Text style={[TABULAR_NUMS, { fontSize: 12, fontWeight: '700', color: tone.color }]}>
                {safety.score}/100
              </Text>
            </View>
            <Text style={{ fontSize: 11, color: palette.muted, marginTop: 1 }} numberOfLines={1}>
              {passTags || safety.summary}
            </Text>
          </View>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={palette.muted}
        />
      </Pressable>

      {expanded ? (
        <View
          style={{
            borderTopWidth: 1,
            borderTopColor: palette.hairline,
            paddingHorizontal: 16,
            paddingVertical: 14,
            gap: 12,
          }}
        >
          <Text style={{ fontSize: 12, lineHeight: 18, color: palette.muted }}>
            {safety.summary}
          </Text>

          {securityMeta ? (
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              <AuditCell
                label="Can Mint More"
                value={securityMeta.mintAuthority === 'no' ? 'No (Locked)' : securityMeta.mintAuthority}
                palette={palette}
              />
              <AuditCell
                label="Can Freeze Funds"
                value={securityMeta.freezeAuthority === 'no' ? 'No (Disabled)' : securityMeta.freezeAuthority}
                palette={palette}
              />
              <AuditCell
                label="Trust Score"
                value={securityMeta.gtScore !== null ? `${Math.round(securityMeta.gtScore)}/100` : 'Unscored'}
                palette={palette}
              />
              <AuditCell
                label="24h Buys / Sells"
                value={`${securityMeta.buys24h.toLocaleString()} / ${securityMeta.sells24h.toLocaleString()}`}
                palette={palette}
              />
            </View>
          ) : null}

          {typeof top10Pct === 'number' ? (
            <View style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted }}>
                  Holder Concentration (Top 10)
                </Text>
                <Text style={[TABULAR_NUMS, { fontSize: 11, fontWeight: '700', color: palette.ink }]}>
                  {top10Pct.toFixed(1)}% · Rest {(100 - top10Pct).toFixed(1)}%
                </Text>
              </View>
              <View
                style={{
                  height: 7,
                  borderRadius: 4,
                  backgroundColor: palette.subtle,
                  overflow: 'hidden',
                  flexDirection: 'row',
                }}
              >
                <View
                  style={{
                    width: `${Math.min(100, Math.max(2, top10Pct))}%`,
                    backgroundColor: top10Pct > 65 ? palette.danger : top10Pct > 40 ? palette.caution : palette.accent,
                  }}
                />
              </View>
            </View>
          ) : null}

          <View style={{ gap: 10 }}>
            {safety.flags.map((flag, idx) => {
              const flagColor =
                flag.level === 'pass'
                  ? palette.positive
                  : flag.level === 'warn'
                    ? palette.caution
                    : palette.danger
              const flagIcon =
                flag.level === 'pass'
                  ? ('checkmark-circle' as const)
                  : flag.level === 'warn'
                    ? ('alert-circle' as const)
                    : ('close-circle' as const)
              return (
                <View key={`${flag.label}-${idx}`} style={{ flexDirection: 'row', gap: 9 }}>
                  <Ionicons name={flagIcon} size={15} color={flagColor} style={{ marginTop: 1 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 12, fontWeight: '600', color: palette.ink }}>
                      {flag.label}
                    </Text>
                    <Text style={{ fontSize: 11, color: palette.muted, marginTop: 1 }}>
                      {flag.detail}
                    </Text>
                  </View>
                </View>
              )
            })}
          </View>
        </View>
      ) : null}
    </View>
  )
}

function AuditCell({
  label,
  value,
  palette,
}: {
  label: string
  value: string
  palette: (typeof OWODA_COLORS)['light'] | (typeof OWODA_COLORS)['dark']
}) {
  return (
    <View
      style={{
        width: '48%',
        backgroundColor: palette.subtle,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 9,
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
