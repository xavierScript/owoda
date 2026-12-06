import Ionicons from '@expo/vector-icons/Ionicons'
import { Text, View } from 'react-native'
import type { SafetyCheckResult } from '../data-access/owoda-api'

export function SafetyVerdictCard({ safety }: { safety: SafetyCheckResult }) {
  const palette =
    safety.verdict === 'SAFE'
      ? {
          bg: 'bg-emerald-50 dark:bg-emerald-950/50',
          border: 'border-emerald-200 dark:border-emerald-800',
          badgeBg: 'bg-emerald-600',
          title: 'Safe to Transact',
          icon: 'shield-checkmark' as const,
          iconColor: '#059669',
        }
      : safety.verdict === 'CAUTION'
        ? {
            bg: 'bg-amber-50 dark:bg-amber-950/40',
            border: 'border-amber-200 dark:border-amber-800',
            badgeBg: 'bg-amber-600',
            title: 'Review Before Signing',
            icon: 'warning' as const,
            iconColor: '#D97706',
          }
        : {
            bg: 'bg-red-50 dark:bg-red-950/40',
            border: 'border-red-200 dark:border-red-800',
            badgeBg: 'bg-red-600',
            title: 'High Risk Token',
            icon: 'alert-circle' as const,
            iconColor: '#DC2626',
          }

  return (
    <View className={`gap-3 rounded-2xl border p-4 ${palette.bg} ${palette.border}`}>
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Ionicons name={palette.icon} size={22} color={palette.iconColor} />
          <View>
            <Text className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Owoda CoinGecko Safety Guard
            </Text>
            <Text className="text-base font-bold text-neutral-900 dark:text-white">{palette.title}</Text>
          </View>
        </View>
        <View className={`rounded-full px-3 py-1 ${palette.badgeBg}`}>
          <Text className="text-xs font-bold text-white">{safety.score}/100</Text>
        </View>
      </View>

      <Text className="text-xs leading-5 text-neutral-700 dark:text-neutral-300">{safety.summary}</Text>

      <View className="gap-2 pt-1">
        {safety.flags.map((flag, idx) => {
          const icon =
            flag.level === 'pass'
              ? { name: 'checkmark-circle' as const, color: '#059669' }
              : flag.level === 'warn'
                ? { name: 'alert-circle' as const, color: '#D97706' }
                : { name: 'close-circle' as const, color: '#DC2626' }
          return (
            <View key={`${flag.label}-${idx}`} className="flex-row items-start gap-2">
              <Ionicons name={icon.name} size={16} color={icon.color} style={{ marginTop: 1 }} />
              <View className="flex-1">
                <Text className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">{flag.label}</Text>
                <Text className="text-[11px] text-neutral-600 dark:text-neutral-400">{flag.detail}</Text>
              </View>
            </View>
          )
        })}
      </View>
    </View>
  )
}
