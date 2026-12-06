import { useEffect, useState } from 'react'
import { Animated, View, type DimensionValue } from 'react-native'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { OWODA_COLORS } from './owoda-tokens'

export function SkeletonBox({
  width = '100%',
  height = 16,
  radius = 8,
}: {
  width?: DimensionValue
  height?: number
  radius?: number
}) {
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const [opacity] = useState(() => new Animated.Value(0.45))

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.9, duration: 750, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 750, useNativeDriver: true }),
      ]),
    )
    loop.start()
    return () => loop.stop()
  }, [opacity])

  return (
    <Animated.View
      style={{
        width,
        height,
        borderRadius: radius,
        backgroundColor: palette.subtle,
        opacity,
      }}
    />
  )
}

export function SkeletonListRows({ count = 4 }: { count?: number }) {
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light

  return (
    <View
      style={{
        backgroundColor: palette.surface,
        borderRadius: 18,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: palette.hairline,
      }}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <View
          key={idx}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 16,
            paddingVertical: 14,
            borderBottomWidth: idx === count - 1 ? 0 : 1,
            borderBottomColor: palette.hairline,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <SkeletonBox width={38} height={38} radius={19} />
            <View style={{ gap: 6 }}>
              <SkeletonBox width={96} height={14} />
              <SkeletonBox width={64} height={11} />
            </View>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 6 }}>
            <SkeletonBox width={82} height={14} />
            <SkeletonBox width={48} height={11} />
          </View>
        </View>
      ))}
    </View>
  )
}
