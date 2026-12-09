import Ionicons from '@expo/vector-icons/Ionicons'
import * as Haptics from 'expo-haptics'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import Animated, { FadeInDown, FadeOutUp } from 'react-native-reanimated'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { OWODA_COLORS, PRESS_FEEDBACK } from './owoda-tokens'

const QUICK_TIPS: {
  icon: keyof typeof Ionicons.glyphMap
  title: string
  body: string
}[] = [
  {
    icon: 'copy-outline',
    title: 'Receive SOL in one tap',
    body: 'Tap your wallet address at the top to copy it or show your Receive QR code.',
  },
  {
    icon: 'storefront-outline',
    title: 'Switch Personal ↔ Business anytime',
    body: 'Flip the top switch to open the SoundBox shop POS and 7-day sales analytics.',
  },
  {
    icon: 'eye-off-outline',
    title: 'Hide balances in public',
    body: 'Tap the eye icon next to your balance to mask every Naira amount on screen.',
  },
  {
    icon: 'lock-closed-outline',
    title: 'Try Owoda Save',
    body: 'Lock SOL on-chain with a 1-min SafeLock demo or create a flexible Target Save goal.',
  },
]

export function FirstOpenTipsCard({ onDismiss }: { onDismiss: () => void }) {
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const [idx, setIdx] = useState(0)

  const tip = QUICK_TIPS[idx]
  const isLast = idx === QUICK_TIPS.length - 1

  function handleNext() {
    void Haptics.selectionAsync()
    if (isLast) {
      onDismiss()
    } else {
      setIdx((prev) => prev + 1)
    }
  }

  return (
    <Animated.View
      entering={FadeInDown.duration(260)}
      exiting={FadeOutUp.duration(200)}
      style={{
        backgroundColor: palette.surface,
        borderRadius: 18,
        padding: 15,
        gap: 12,
        borderWidth: 1,
        borderColor: palette.accent,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View
            style={{
              width: 24,
              height: 24,
              borderRadius: 8,
              backgroundColor: palette.accentSoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name={tip.icon} size={13} color={palette.accent} />
          </View>
          <Text style={{ fontSize: 11, fontWeight: '700', color: palette.accent, textTransform: 'uppercase' }}>
            Quick Tip {idx + 1} of {QUICK_TIPS.length}
          </Text>
        </View>
        <Pressable
          hitSlop={10}
          onPress={() => {
            void Haptics.selectionAsync()
            onDismiss()
          }}
        >
          <Ionicons name="close" size={16} color={palette.muted} />
        </Pressable>
      </View>

      <View style={{ gap: 3 }}>
        <Text style={{ fontSize: 14, fontWeight: '700', color: palette.ink }}>{tip.title}</Text>
        <Text style={{ fontSize: 12, lineHeight: 18, color: palette.muted }}>{tip.body}</Text>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', gap: 5 }}>
          {QUICK_TIPS.map((item, i) => (
            <View
              key={item.title}
              style={{
                width: i === idx ? 16 : 6,
                height: 6,
                borderRadius: 999,
                backgroundColor: i === idx ? palette.accent : palette.hairline,
              }}
            />
          ))}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          {!isLast ? (
            <Pressable
              hitSlop={8}
              onPress={() => {
                void Haptics.selectionAsync()
                onDismiss()
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: '600', color: palette.muted }}>Skip</Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={handleNext}
            style={({ pressed }) => [
              {
                backgroundColor: palette.accent,
                paddingHorizontal: 14,
                paddingVertical: 7,
                borderRadius: 999,
              },
              pressed && PRESS_FEEDBACK,
            ]}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#FFFFFF' }}>
              {isLast ? 'Got it' : 'Next'}
            </Text>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  )
}
