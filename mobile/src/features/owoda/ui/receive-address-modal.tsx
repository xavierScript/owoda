import Ionicons from '@expo/vector-icons/Ionicons'
import * as Clipboard from 'expo-clipboard'
import * as Haptics from 'expo-haptics'
import { useToast } from 'heroui-native/toast'
import { useState } from 'react'
import { Modal, Pressable, ScrollView, Share, Text, View } from 'react-native'
import QRCode from 'react-native-qrcode-svg'
import Animated, { FadeInDown } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { OWODA_COLORS, PRESS_FEEDBACK } from './owoda-tokens'

export function ReceiveAddressModal({
  visible,
  address,
  skrDomain,
  clusterMode,
  onClose,
}: {
  visible: boolean
  address: string
  skrDomain?: string | null
  clusterMode: 'devnet' | 'mainnet'
  onClose: () => void
}) {
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const insets = useSafeAreaInsets()
  const { toast } = useToast()
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    await Clipboard.setStringAsync(address)
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    setCopied(true)
    toast.show({
      label: 'Address copied',
      description: 'Paste it anywhere to receive SOL or USDC.',
      variant: 'success',
      placement: 'bottom',
    })
    setTimeout(() => setCopied(false), 2000)
  }

  function handleShare() {
    void Haptics.selectionAsync()
    const header = skrDomain ? `My Owoda Solana address (${skrDomain}):` : 'My Owoda Solana address:'
    void Share.share({
      message: `${header}\n${address}`,
    })
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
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
            maxHeight: '88%',
            paddingTop: 10,
            paddingBottom: Math.max(24, insets.bottom + 14),
            borderTopWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          {/* Drag Handle */}
          <View style={{ alignItems: 'center', marginBottom: 8 }}>
            <View style={{ width: 38, height: 4, borderRadius: 999, backgroundColor: palette.hairline }} />
          </View>

          <ScrollView
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8, gap: 16 }}
            showsVerticalScrollIndicator={false}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ gap: 2 }}>
                <Text style={{ fontSize: 18, fontWeight: '800', letterSpacing: -0.3, color: palette.ink }}>
                  Receive SOL or USDC
                </Text>
                <Text style={{ fontSize: 12, color: palette.muted }}>
                  Scan this QR or copy your address to get paid.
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

            {/* QR Container */}
            <Animated.View
              entering={FadeInDown.duration(240)}
              style={{
                alignItems: 'center',
                backgroundColor: '#FFFFFF',
                borderRadius: 22,
                paddingVertical: 22,
                paddingHorizontal: 20,
                borderWidth: 1,
                borderColor: palette.hairline,
                gap: 12,
              }}
            >
              <QRCode value={`solana:${address}`} size={188} backgroundColor="#FFFFFF" color="#111827" />
              {skrDomain ? (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 5,
                    backgroundColor: '#ECFDF5',
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 999,
                  }}
                >
                  <Ionicons name="at-circle" size={13} color="#059669" />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#059669' }}>{skrDomain}</Text>
                </View>
              ) : null}
            </Animated.View>

            {/* Full Address Box */}
            <Pressable
              onPress={() => void handleCopy()}
              style={({ pressed }) => [
                {
                  backgroundColor: palette.subtle,
                  borderRadius: 14,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  gap: 4,
                  borderWidth: 1,
                  borderColor: copied ? palette.accent : palette.hairline,
                },
                pressed && PRESS_FEEDBACK,
              ]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 10, fontWeight: '700', color: palette.muted, textTransform: 'uppercase' }}>
                  Your Solana Wallet Address
                </Text>
                <Text style={{ fontSize: 10, fontWeight: '700', color: palette.accent }}>
                  {copied ? 'Copied!' : 'Tap to copy'}
                </Text>
              </View>
              <Text
                selectable
                style={{ fontFamily: 'monospace', fontSize: 12, lineHeight: 18, color: palette.ink }}
              >
                {address}
              </Text>
            </Pressable>

            {/* Tip Banner */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'flex-start',
                gap: 8,
                backgroundColor: palette.accentSoft,
                borderRadius: 12,
                paddingHorizontal: 12,
                paddingVertical: 10,
              }}
            >
              <Ionicons name="notifications-outline" size={15} color={palette.accent} style={{ marginTop: 1 }} />
              <Text style={{ flex: 1, fontSize: 11, lineHeight: 16, color: palette.ink }}>
                Tip: Copy this address to receive {clusterMode === 'devnet' ? 'Devnet test ' : ''}SOL from another
                wallet or friend. Owoda will notify you automatically when SOL arrives.
              </Text>
            </View>

            {/* Primary Actions */}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable
                onPress={() => void handleCopy()}
                style={({ pressed }) => [
                  {
                    flex: 1.3,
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
                <Ionicons name={copied ? 'checkmark-circle' : 'copy-outline'} size={17} color="#FFFFFF" />
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>
                  {copied ? 'Copied!' : 'Copy Address'}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleShare}
                style={({ pressed }) => [
                  {
                    flex: 1,
                    backgroundColor: palette.subtle,
                    borderRadius: 14,
                    paddingVertical: 14,
                    borderWidth: 1,
                    borderColor: palette.hairline,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                  },
                  pressed && PRESS_FEEDBACK,
                ]}
              >
                <Ionicons name="share-outline" size={17} color={palette.ink} />
                <Text style={{ fontSize: 14, fontWeight: '700', color: palette.ink }}>Share</Text>
              </Pressable>
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  )
}
