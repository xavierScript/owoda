import { useState } from 'react'
import { Image, Text, View } from 'react-native'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { OWODA_COLORS } from './owoda-tokens'

export function TokenAvatar({
  symbol,
  logoUrl,
  size = 38,
}: {
  symbol: string
  logoUrl?: string | null
  size?: number
}) {
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const [failed, setFailed] = useState(false)

  if (logoUrl && !failed) {
    return (
      <Image
        source={{ uri: logoUrl }}
        onError={() => setFailed(true)}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: palette.subtle,
        }}
      />
    )
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: palette.subtle,
        borderWidth: 1,
        borderColor: palette.hairline,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text
        style={{
          fontSize: Math.max(10, Math.round(size * 0.3)),
          fontWeight: '700',
          color: palette.ink,
          letterSpacing: -0.2,
        }}
      >
        {symbol.slice(0, 3).toUpperCase()}
      </Text>
    </View>
  )
}
