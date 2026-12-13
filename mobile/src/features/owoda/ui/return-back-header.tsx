import Ionicons from '@expo/vector-icons/Ionicons'
import { router, Stack } from 'expo-router'
import { useEffect } from 'react'
import { BackHandler, Pressable } from 'react-native'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { OWODA_COLORS } from './owoda-tokens'

export function ReturnBackHeader({ from, title }: { from?: string; title: string }) {
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light

  const targetRoute =
    from === 'markets' ? '/markets' : from === 'home' || from === 'overview' ? '/' : null

  useEffect(() => {
    if (!targetRoute) return
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      router.navigate(targetRoute)
      return true
    })
    return () => sub.remove()
  }, [targetRoute])

  if (!targetRoute) return null

  return (
    <Stack.Screen
      options={{
        title,
        headerLeft: () => (
          <Pressable
            hitSlop={10}
            onPress={() => router.navigate(targetRoute)}
            style={{ paddingRight: 16, paddingVertical: 4 }}
          >
            <Ionicons name="arrow-back" size={22} color={palette.ink} />
          </Pressable>
        ),
      }}
    />
  )
}
