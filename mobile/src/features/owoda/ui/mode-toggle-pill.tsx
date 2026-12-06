import * as Haptics from 'expo-haptics'
import { Pressable, Text, View } from 'react-native'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { setOwodaMode, useOwodaMode, type OwodaMode } from '../data-access/owoda-store'
import { OWODA_COLORS } from './owoda-tokens'

export function ModeTogglePill({ onChange }: { onChange?: (mode: OwodaMode) => void }) {
  const mode = useOwodaMode()
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light

  function select(next: OwodaMode) {
    if (next === mode) return
    void Haptics.selectionAsync()
    setOwodaMode(next)
    onChange?.(next)
  }

  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: palette.subtle,
        borderRadius: 999,
        padding: 3,
        borderWidth: 1,
        borderColor: palette.hairline,
      }}
    >
      <Pressable
        onPress={() => select('BUYER')}
        style={{
          paddingHorizontal: 12,
          paddingVertical: 5,
          borderRadius: 999,
          backgroundColor: mode === 'BUYER' ? palette.surface : 'transparent',
        }}
      >
        <Text
          style={{
            fontSize: 12,
            fontWeight: mode === 'BUYER' ? '700' : '500',
            color: mode === 'BUYER' ? palette.ink : palette.muted,
          }}
        >
          Buyer
        </Text>
      </Pressable>
      <Pressable
        onPress={() => select('MERCHANT')}
        style={{
          paddingHorizontal: 12,
          paddingVertical: 5,
          borderRadius: 999,
          backgroundColor: mode === 'MERCHANT' ? OWODA_COLORS.terminal.surface : 'transparent',
        }}
      >
        <Text
          style={{
            fontSize: 12,
            fontWeight: mode === 'MERCHANT' ? '700' : '500',
            color: mode === 'MERCHANT' ? OWODA_COLORS.terminal.ink : palette.muted,
          }}
        >
          Merchant
        </Text>
      </Pressable>
    </View>
  )
}
