import Ionicons from '@expo/vector-icons/Ionicons'
import * as Clipboard from 'expo-clipboard'
import * as Haptics from 'expo-haptics'
import * as Linking from 'expo-linking'
import { useToast } from 'heroui-native/toast'
import { useState } from 'react'
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { OWODA_COLORS, PRESS_FEEDBACK } from './owoda-tokens'

export const FEEDBACK_FORM_URL =
  process.env.EXPO_PUBLIC_FEEDBACK_URL?.trim() || 'https://forms.gle/ujbvGA45rC83uyuT8'

const CATEGORIES = [
  { id: 'bug', label: 'Report Bug', icon: 'bug-outline' as const },
  { id: 'idea', label: 'Feature Idea', icon: 'bulb-outline' as const },
  { id: 'love', label: 'General Feedback', icon: 'heart-outline' as const },
]

export function FeedbackModal({
  visible,
  onClose,
}: {
  visible: boolean
  onClose: () => void
}) {
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const insets = useSafeAreaInsets()
  const { toast } = useToast()

  const [category, setCategory] = useState<'bug' | 'idea' | 'love'>('idea')
  const [note, setNote] = useState('')

  async function handleOpenForm() {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    const trimmed = note.trim()
    if (trimmed) {
      const catLabel = CATEGORIES.find((c) => c.id === category)?.label ?? 'Feedback'
      await Clipboard.setStringAsync(`[Owoda v1.1 · ${catLabel}] ${trimmed}`)
      toast.show({
        label: 'Note copied & opening form',
        description: 'Paste your note right into the feedback form.',
        variant: 'success',
        placement: 'bottom',
      })
    } else {
      toast.show({
        label: 'Opening feedback form',
        description: 'Thank you for helping improve Owoda.',
        variant: 'success',
        placement: 'bottom',
      })
    }
    setNote('')
    onClose()
    void Linking.openURL(FEEDBACK_FORM_URL)
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1, justifyContent: 'flex-end' }}
      >
        <Pressable
          onPress={onClose}
          style={{
            flex: 1,
            backgroundColor: 'rgba(10, 13, 11, 0.56)',
            justifyContent: 'flex-end',
          }}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={{
              backgroundColor: palette.surface,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              maxHeight: '85%',
              paddingTop: 10,
              paddingBottom: Math.max(24, insets.bottom + 14),
              borderTopWidth: 1,
              borderColor: palette.hairline,
            }}
          >
            <View style={{ alignItems: 'center', marginBottom: 8 }}>
              <View style={{ width: 38, height: 4, borderRadius: 999, backgroundColor: palette.hairline }} />
            </View>

            <ScrollView
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8, gap: 14 }}
              keyboardShouldPersistTaps="handled"
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ gap: 2 }}>
                  <Text style={{ fontSize: 18, fontWeight: '800', color: palette.ink }}>
                    Send Feedback
                  </Text>
                  <Text style={{ fontSize: 12, color: palette.muted }}>
                    Help shape Owoda&apos;s Mainnet launch (takes under 60s).
                  </Text>
                </View>
                <Pressable
                  hitSlop={10}
                  onPress={onClose}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: palette.subtle,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name="close" size={18} color={palette.ink} />
                </Pressable>
              </View>

              <View style={{ flexDirection: 'row', gap: 8 }}>
                {CATEGORIES.map((item) => {
                  const active = category === item.id
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        void Haptics.selectionAsync()
                        setCategory(item.id as 'bug' | 'idea' | 'love')
                      }}
                      style={{
                        flex: 1,
                        alignItems: 'center',
                        gap: 4,
                        paddingVertical: 10,
                        paddingHorizontal: 6,
                        borderRadius: 12,
                        backgroundColor: active ? palette.accentSoft : palette.subtle,
                        borderWidth: 1,
                        borderColor: active ? palette.accent : palette.hairline,
                      }}
                    >
                      <Ionicons name={item.icon} size={16} color={active ? palette.accent : palette.muted} />
                      <Text
                        numberOfLines={1}
                        style={{
                          fontSize: 11,
                          fontWeight: '700',
                          color: active ? palette.accent : palette.ink,
                        }}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  )
                })}
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: palette.muted }}>
                  Quick note (optional — auto-copied for the form)
                </Text>
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  placeholder="Tell us what worked well, felt confusing, or broke..."
                  placeholderTextColor={palette.muted}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  style={{
                    minHeight: 84,
                    backgroundColor: palette.subtle,
                    borderRadius: 14,
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                    fontSize: 13,
                    color: palette.ink,
                    borderWidth: 1,
                    borderColor: palette.hairline,
                  }}
                />
              </View>

              <Pressable
                onPress={() => void handleOpenForm()}
                style={({ pressed }) => [
                  {
                    backgroundColor: palette.accent,
                    borderRadius: 14,
                    paddingVertical: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                  },
                  pressed && PRESS_FEEDBACK,
                ]}
              >
                <Ionicons name="open-outline" size={17} color="#FFFFFF" />
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>
                  Open 60-Second Feedback Form
                </Text>
              </Pressable>
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  )
}
