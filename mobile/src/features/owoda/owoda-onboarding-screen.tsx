import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Haptics from 'expo-haptics'
import { useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import Animated, { FadeInDown } from 'react-native-reanimated'
import { SafeAreaView } from 'react-native-safe-area-context'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import {
  setBusinessInfo,
  setDemoMainnetPreview,
  setOnboardingCompleted,
  setOwodaMode,
  useBusinessInfo,
  useOwodaMode,
  type OwodaMode,
} from './data-access/owoda-store'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { OWODA_COLORS, PRESS_FEEDBACK } from './ui/owoda-tokens'

const TOTAL_STEPS = 2

const VALUE_PILLARS: {
  icon: keyof typeof Ionicons.glyphMap
  title: string
  body: string
}[] = [
  {
    icon: 'cash-outline',
    title: 'See your crypto in ₦ Naira',
    body: 'Track live balances, profit, US stocks & gold in ₦—with 1-tap privacy in public.',
  },
  {
    icon: 'lock-closed-outline',
    title: 'Save with real discipline',
    body: 'Lock rent or tuition in timed SafeLock vaults, or build flexible Target Save goals.',
  },
  {
    icon: 'storefront-outline',
    title: 'Pay, split bills & run a shop POS',
    body: 'Send ₦ to contacts or .skr names, or accept QR payments with spoken SoundBox alerts.',
  },
]

export function OwodaOnboardingScreen() {
  const { account, connect } = useMobileWallet()
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light

  const currentMode = useOwodaMode()
  const storedBiz = useBusinessInfo()

  const [step, setStep] = useState(0)
  const [selectedRole, setSelectedRole] = useState<OwodaMode>(currentMode)
  const [bizName, setBizName] = useState(storedBiz.businessName === 'Owoda Store' ? '' : storedBiz.businessName)

  function persistRoleSelection() {
    setOwodaMode(selectedRole)
    if (selectedRole === 'MERCHANT' && bizName.trim()) {
      setBusinessInfo(bizName.trim(), storedBiz.businessCategory)
    }
  }

  function finishOnboarding(enableDemo = false) {
    persistRoleSelection()
    if (enableDemo) {
      setDemoMainnetPreview(true)
    }
    setOnboardingCompleted(true)
  }

  async function handleConnectAndFinish() {
    await connect()
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    finishOnboarding(false)
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.canvas }}>
      <View style={{ flex: 1, paddingHorizontal: 22, paddingTop: 12, paddingBottom: 20, justifyContent: 'space-between' }}>
        {/* Top Brand + Skip */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: palette.accent,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: '800', color: '#FFFFFF' }}>₦</Text>
            </View>
            <Text style={{ fontSize: 18, fontWeight: '700', letterSpacing: -0.4, color: palette.ink }}>
              Owoda
            </Text>
          </View>

          {step === 0 ? (
            <Pressable hitSlop={10} onPress={() => setStep(1)}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: palette.muted }}>Skip</Text>
            </Pressable>
          ) : (
            <Pressable hitSlop={10} onPress={() => setStep(0)}>
              <Text style={{ fontSize: 13, fontWeight: '600', color: palette.muted }}>Back</Text>
            </Pressable>
          )}
        </View>

        {/* Step Content */}
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingVertical: 18, gap: 22 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {step === 0 ? (
            <Animated.View entering={FadeInDown.duration(240)} style={{ gap: 22 }}>
              <View style={{ gap: 10 }}>
                <View
                  style={{
                    alignSelf: 'flex-start',
                    backgroundColor: palette.accentSoft,
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 999,
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: palette.accent }}>
                    Everyday Naira Crypto App
                  </Text>
                </View>

                <Text
                  style={{
                    fontSize: 30,
                    fontWeight: '800',
                    letterSpacing: -0.9,
                    lineHeight: 36,
                    color: palette.ink,
                  }}
                >
                  Spend, save &amp; get paid in{' '}
                  <Text style={{ color: palette.accent }}>₦ Naira</Text> — from your crypto wallet.
                </Text>

                <Text style={{ fontSize: 14, lineHeight: 21, color: palette.muted }}>
                  Owoda turns Solana into an everyday Nigerian money app—without mental dollar math or giving up control of your wallet.
                </Text>
              </View>

              {/* 3 Scannable Everyday Pillars */}
              <View
                style={{
                  backgroundColor: palette.surface,
                  borderRadius: 22,
                  padding: 16,
                  gap: 14,
                  borderWidth: 1,
                  borderColor: palette.hairline,
                }}
              >
                {VALUE_PILLARS.map((item, idx) => (
                  <View
                    key={item.title}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'flex-start',
                      gap: 12,
                      paddingBottom: idx === VALUE_PILLARS.length - 1 ? 0 : 12,
                      borderBottomWidth: idx === VALUE_PILLARS.length - 1 ? 0 : 1,
                      borderBottomColor: palette.hairline,
                    }}
                  >
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 12,
                        backgroundColor: palette.accentSoft,
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginTop: 1,
                      }}
                    >
                      <Ionicons name={item.icon} size={18} color={palette.accent} />
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: palette.ink }}>{item.title}</Text>
                      <Text style={{ fontSize: 12, lineHeight: 18, color: palette.muted }}>{item.body}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </Animated.View>
          ) : (
            <Animated.View entering={FadeInDown.duration(240)} style={{ gap: 20 }}>
              <View style={{ gap: 8 }}>
                <Text style={{ fontSize: 28, fontWeight: '800', letterSpacing: -0.8, lineHeight: 34, color: palette.ink }}>
                  Start in one tap.
                </Text>
                <Text style={{ fontSize: 14, lineHeight: 21, color: palette.muted }}>
                  Pick how you&apos;d like to start (you can switch between Personal and Business POS anytime), then connect Phantom, Solflare, or your Android wallet.
                </Text>
              </View>

              {/* Compact 2-Pill Mode Switch */}
              <View
                style={{
                  flexDirection: 'row',
                  backgroundColor: palette.surface,
                  borderRadius: 16,
                  padding: 4,
                  borderWidth: 1,
                  borderColor: palette.hairline,
                  gap: 4,
                }}
              >
                {(
                  [
                    { id: 'BUYER', label: 'Personal', icon: 'wallet-outline' },
                    { id: 'MERCHANT', label: 'Business POS', icon: 'storefront-outline' },
                  ] as const
                ).map((item) => {
                  const active = selectedRole === item.id
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => setSelectedRole(item.id)}
                      style={{
                        flex: 1,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        paddingVertical: 12,
                        borderRadius: 12,
                        backgroundColor: active ? palette.accent : 'transparent',
                      }}
                    >
                      <Ionicons name={item.icon} size={16} color={active ? '#FFFFFF' : palette.muted} />
                      <Text style={{ fontSize: 13, fontWeight: '700', color: active ? '#FFFFFF' : palette.ink }}>
                        {item.label}
                      </Text>
                    </Pressable>
                  )
                })}
              </View>

              {selectedRole === 'MERCHANT' ? (
                <View style={{ gap: 6 }}>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: palette.muted }}>
                    Shop or Business Name (optional — shown on receipts)
                  </Text>
                  <TextInput
                    value={bizName}
                    onChangeText={setBizName}
                    placeholder="e.g. Kemi's Kitchen or Tunde Studio"
                    placeholderTextColor={palette.muted}
                    style={{
                      backgroundColor: palette.surface,
                      borderWidth: 1,
                      borderColor: palette.hairline,
                      borderRadius: 14,
                      paddingHorizontal: 14,
                      paddingVertical: 12,
                      fontSize: 14,
                      color: palette.ink,
                    }}
                  />
                </View>
              ) : null}

              {/* Self-Custody Trust Pill */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                  backgroundColor: palette.subtle,
                  borderRadius: 14,
                  paddingHorizontal: 14,
                  paddingVertical: 11,
                }}
              >
                <Ionicons name="shield-checkmark-outline" size={18} color={palette.accent} />
                <Text style={{ flex: 1, fontSize: 12, lineHeight: 17, color: palette.muted }}>
                  Your money stays in your own wallet. This preview runs on Solana Devnet (free test funds) with live Naira market data.
                </Text>
              </View>

              <View style={{ gap: 10, paddingTop: 2 }}>
                {account ? (
                  <Pressable
                    onPress={() => finishOnboarding(false)}
                    style={({ pressed }) => [
                      {
                        backgroundColor: palette.accent,
                        borderRadius: 16,
                        paddingVertical: 16,
                        alignItems: 'center',
                      },
                      pressed && PRESS_FEEDBACK,
                    ]}
                  >
                    <Text style={{ fontSize: 15, fontWeight: '700', color: '#FFFFFF' }}>
                      Continue to Owoda
                    </Text>
                  </Pressable>
                ) : (
                  <WalletUiConnectButton connect={handleConnectAndFinish} size="lg">
                    Connect Wallet &amp; Start
                  </WalletUiConnectButton>
                )}

                <Pressable
                  onPress={() => finishOnboarding(true)}
                  style={({ pressed }) => [
                    {
                      borderRadius: 16,
                      paddingVertical: 14,
                      alignItems: 'center',
                      backgroundColor: palette.surface,
                      borderWidth: 1,
                      borderColor: palette.hairline,
                    },
                    pressed && PRESS_FEEDBACK,
                  ]}
                >
                  <Text style={{ fontSize: 14, fontWeight: '600', color: palette.ink }}>
                    Try Live Demo First (No Wallet Needed) →
                  </Text>
                </Pressable>
              </View>

              <CoinGeckoAttribution />
            </Animated.View>
          )}
        </ScrollView>

        {/* Bottom Progress Dots + Get Started Button */}
        <View style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
            {Array.from({ length: TOTAL_STEPS }).map((_, idx) => (
              <View
                key={idx}
                style={{
                  width: idx === step ? 22 : 7,
                  height: 7,
                  borderRadius: 4,
                  backgroundColor: idx === step ? palette.accent : palette.hairline,
                }}
              />
            ))}
          </View>

          {step === 0 ? (
            <Pressable
              onPress={() => setStep(1)}
              style={({ pressed }) => [
                {
                  backgroundColor: palette.accent,
                  borderRadius: 16,
                  paddingVertical: 16,
                  alignItems: 'center',
                },
                pressed && PRESS_FEEDBACK,
              ]}
            >
              <Text style={{ fontSize: 15, fontWeight: '700', color: '#FFFFFF' }}>
                Get Started
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  )
}
