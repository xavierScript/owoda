import Ionicons from '@expo/vector-icons/Ionicons'
import * as Linking from 'expo-linking'
import { Pressable, Text, View } from 'react-native'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { OWODA_COLORS, TABULAR_NUMS } from './owoda-tokens'

export function CoinGeckoAttribution({ observedAt }: { observedAt?: string }) {
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light

  const timeLabel = observedAt
    ? new Date(observedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null

  return (
    <Pressable
      onPress={() =>
        void Linking.openURL('https://www.coingecko.com?utm_source=owoda&utm_medium=referral')
      }
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 10,
      }}
    >
      <View
        style={{
          width: 7,
          height: 7,
          borderRadius: 4,
          backgroundColor: palette.accent,
        }}
      />
      <Text style={[TABULAR_NUMS, { fontSize: 11, color: palette.muted }]}>
        Data provided by{' '}
        <Text style={{ fontWeight: '600', color: palette.ink }}>CoinGecko</Text>
        {timeLabel ? ` · Updated ${timeLabel}` : ''}
      </Text>
      <Ionicons name="arrow-up-outline" size={11} color={palette.muted} style={{ transform: [{ rotate: '45deg' }] }} />
    </Pressable>
  )
}
