import Ionicons from '@expo/vector-icons/Ionicons'
import * as Haptics from 'expo-haptics'
import { Modal, Pressable, Text } from 'react-native'
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { OWODA_COLORS, PRESS_FEEDBACK, TABULAR_NUMS } from './owoda-tokens'

export interface ActionSuccessPayload {
  title: string
  amountLabel?: string
  subtitle: string
}

export function ActionSuccessModal({
  payload,
  onClose,
}: {
  payload: ActionSuccessPayload | null
  onClose: () => void
}) {
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light

  if (!payload) return null

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        style={{
          flex: 1,
          backgroundColor: 'rgba(10, 13, 11, 0.56)',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 24,
        }}
      >
        <Animated.View
          entering={ZoomIn.springify().damping(16).stiffness(220)}
          style={{
            width: '100%',
            maxWidth: 340,
            backgroundColor: palette.surface,
            borderRadius: 24,
            padding: 24,
            alignItems: 'center',
            gap: 12,
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          <Animated.View
            entering={ZoomIn.delay(80).springify().damping(12)}
            style={{
              width: 60,
              height: 60,
              borderRadius: 30,
              backgroundColor: palette.accentSoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="checkmark-circle" size={38} color={palette.accent} />
          </Animated.View>

          <Animated.View entering={FadeIn.delay(110).duration(200)} style={{ alignItems: 'center', gap: 5 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: palette.ink, textAlign: 'center' }}>
              {payload.title}
            </Text>
            {payload.amountLabel ? (
              <Text style={[TABULAR_NUMS, { fontSize: 22, fontWeight: '800', color: palette.accent }]}>
                {payload.amountLabel}
              </Text>
            ) : null}
            <Text style={{ fontSize: 13, lineHeight: 19, color: palette.muted, textAlign: 'center' }}>
              {payload.subtitle}
            </Text>
          </Animated.View>

          <Pressable
            onPress={() => {
              void Haptics.selectionAsync()
              onClose()
            }}
            style={({ pressed }) => [
              {
                width: '100%',
                marginTop: 4,
                backgroundColor: palette.accent,
                borderRadius: 14,
                paddingVertical: 13,
                alignItems: 'center',
              },
              pressed && PRESS_FEEDBACK,
            ]}
          >
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>Done</Text>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  )
}
