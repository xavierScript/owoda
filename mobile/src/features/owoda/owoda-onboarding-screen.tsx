import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Haptics from 'expo-haptics'
import { useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import {
  setBusinessInfo,
  setOnboardingCompleted,
  setOwodaMode,
  useBusinessInfo,
  useOwodaMode,
  type OwodaMode,
} from './data-access/owoda-store'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { NairaAmount } from './ui/naira-amount'
import { OWODA_COLORS, PRESS_FEEDBACK, TABULAR_NUMS } from './ui/owoda-tokens'

const TOTAL_STEPS = 4

export function OwodaOnboardingScreen() {
  const { account, connect } = useMobileWallet()
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light

  const currentMode = useOwodaMode()
  const storedBiz = useBusinessInfo()

  const [step, setStep] = useState(0)
  const [selectedRole, setSelectedRole] = useState<OwodaMode>(currentMode)
  const [bizName, setBizName] = useState(storedBiz.businessName === 'Owoda Store' ? '' : storedBiz.businessName)

  function handleNext() {
    void Haptics.selectionAsync()
    if (step === 2) {
      setOwodaMode(selectedRole)
      if (selectedRole === 'MERCHANT' && bizName.trim()) {
        setBusinessInfo(bizName.trim(), storedBiz.businessCategory)
      }
    }
    if (step < TOTAL_STEPS - 1) {
      setStep((s) => s + 1)
    }
  }

  function finishOnboarding() {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    setOwodaMode(selectedRole)
    if (selectedRole === 'MERCHANT' && bizName.trim()) {
      setBusinessInfo(bizName.trim(), storedBiz.businessCategory)
    }
    setOnboardingCompleted(true)
  }

  async function handleConnectAndFinish() {
    await connect()
    finishOnboarding()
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

          {step < TOTAL_STEPS - 1 ? (
            <Pressable
              onPress={() => {
                void Haptics.selectionAsync()
                setStep(TOTAL_STEPS - 1)
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: '600', color: palette.muted }}>Skip</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Step Content */}
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingVertical: 18, gap: 24 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {step === 0 ? (
            <View style={{ gap: 24 }}>
              {/* Visual Preview Card */}
              <View
                style={{
                  backgroundColor: palette.surface,
                  borderRadius: 24,
                  padding: 20,
                  gap: 14,
                  borderWidth: 1,
                  borderColor: palette.hairline,
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted, textTransform: 'uppercase', letterSpacing: 0.6 }}>
                  Naira-First Portfolio
                </Text>
                <NairaAmount amount={4825000} size="xl" color={palette.ink} />
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {[
                    { s: 'SOL', v: '₦2.10M' },
                    { s: 'USDC', v: '₦1.50M' },
                    { s: 'SKR', v: '₦1.22M' },
                  ].map((item) => (
                    <View
                      key={item.s}
                      style={{
                        flex: 1,
                        backgroundColor: palette.subtle,
                        borderRadius: 12,
                        paddingVertical: 10,
                        paddingHorizontal: 10,
                      }}
                    >
                      <Text style={{ fontSize: 10, fontWeight: '600', color: palette.muted }}>{item.s}</Text>
                      <Text style={[TABULAR_NUMS, { fontSize: 13, fontWeight: '700', color: palette.ink, marginTop: 2 }]}>
                        {item.v}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={{ gap: 10 }}>
                <Text style={{ fontSize: 30, fontWeight: '700', letterSpacing: -0.9, lineHeight: 35, color: palette.ink }}>
                  Your crypto,{'\n'}priced in Naira.
                </Text>
                <Text style={{ fontSize: 15, lineHeight: 23, color: palette.muted }}>
                  See what your Solana assets, realized PnL, and tokenized stocks &amp; gold are worth in ₦—without mental exchange-rate math.
                </Text>
              </View>
            </View>
          ) : null}

          {step === 1 ? (
            <View style={{ gap: 24 }}>
              <View
                style={{
                  backgroundColor: palette.surface,
                  borderRadius: 24,
                  padding: 20,
                  gap: 14,
                  borderWidth: 1,
                  borderColor: palette.hairline,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 16,
                        backgroundColor: palette.accentSoft,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons name="shield-checkmark" size={17} color={palette.accent} />
                    </View>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: palette.ink }}>
                      Pre-Pay Safety Guard
                    </Text>
                  </View>
                  <View style={{ backgroundColor: palette.accentSoft, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 }}>
                    <Text style={[TABULAR_NUMS, { fontSize: 11, fontWeight: '700', color: palette.accent }]}>
                      Safe · 92/100
                    </Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <MiniMetric label="Liquidity" value="₦20.6B" palette={palette} />
                  <MiniMetric label="Top 10" value="18.4%" palette={palette} />
                  <MiniMetric label="Authorities" value="Revoked" palette={palette} accent />
                </View>
              </View>

              <View style={{ gap: 10 }}>
                <Text style={{ fontSize: 30, fontWeight: '700', letterSpacing: -0.9, lineHeight: 35, color: palette.ink }}>
                  Check before you spend.{'\n'}Charge in ₦ anywhere.
                </Text>
                <Text style={{ fontSize: 15, lineHeight: 23, color: palette.muted }}>
                  Scan any QR code or token mint for live CoinGecko liquidity, whale holders, and security checks before signing in your own wallet.
                </Text>
              </View>
            </View>
          ) : null}

          {step === 2 ? (
            <View style={{ gap: 20 }}>
              <View style={{ gap: 8 }}>
                <Text style={{ fontSize: 28, fontWeight: '700', letterSpacing: -0.8, color: palette.ink }}>
                  How will you use Owoda?
                </Text>
                <Text style={{ fontSize: 14, lineHeight: 21, color: palette.muted }}>
                  Both modes live inside one account—you can switch between Buyer and Merchant anytime in one tap.
                </Text>
              </View>

              <View style={{ gap: 12 }}>
                <RoleChoiceCard
                  selected={selectedRole === 'BUYER'}
                  icon="wallet-outline"
                  title="Personal Spending (Buyer)"
                  desc="Track balances in ₦, save in SafeLock or Target Save, split bills, send to .skr names, and scan QR codes."
                  palette={palette}
                  onPress={() => {
                    void Haptics.selectionAsync()
                    setSelectedRole('BUYER')
                  }}
                />
                <RoleChoiceCard
                  selected={selectedRole === 'MERCHANT'}
                  icon="storefront-outline"
                  title="Accept Payments (Merchant POS)"
                  desc="Key in Naira invoices on a counter keypad, hear SoundBox voice alerts on settlement, and export CSV statements."
                  palette={palette}
                  onPress={() => {
                    void Haptics.selectionAsync()
                    setSelectedRole('MERCHANT')
                  }}
                />
              </View>

              {selectedRole === 'MERCHANT' ? (
                <View style={{ gap: 6 }}>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: palette.muted }}>
                    Your Business Name (shown on QR receipts)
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
            </View>
          ) : null}

          {step === 3 ? (
            <View style={{ gap: 22 }}>
              <View
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 18,
                  backgroundColor: palette.accentSoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name="key-outline" size={28} color={palette.accent} />
              </View>

              <View style={{ gap: 10 }}>
                <Text style={{ fontSize: 28, fontWeight: '700', letterSpacing: -0.8, lineHeight: 34, color: palette.ink }}>
                  Non-custodial by design.
                </Text>
                <Text style={{ fontSize: 15, lineHeight: 23, color: palette.muted }}>
                  Connect your Solana wallet via Mobile Wallet Adapter—Owoda never touches your seed phrase or holds customer funds.
                </Text>
              </View>

              <View style={{ gap: 10, paddingTop: 4 }}>
                {account ? (
                  <Pressable
                    onPress={finishOnboarding}
                    style={{
                      backgroundColor: palette.accent,
                      borderRadius: 16,
                      paddingVertical: 16,
                      alignItems: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 15, fontWeight: '700', color: '#FFFFFF' }}>
                      Continue to Owoda
                    </Text>
                  </Pressable>
                ) : (
                  <WalletUiConnectButton connect={handleConnectAndFinish} size="lg">
                    Connect Solana Wallet
                  </WalletUiConnectButton>
                )}

                <Pressable
                  onPress={finishOnboarding}
                  style={{
                    borderRadius: 16,
                    paddingVertical: 14,
                    alignItems: 'center',
                    backgroundColor: palette.surface,
                    borderWidth: 1,
                    borderColor: palette.hairline,
                  }}
                >
                  <Text style={{ fontSize: 14, fontWeight: '600', color: palette.ink }}>
                    Explore Live Naira Markets First →
                  </Text>
                </Pressable>
              </View>

              <CoinGeckoAttribution />
            </View>
          ) : null}
        </ScrollView>

        {/* Bottom Progress Dots + Continue Button */}
        <View style={{ gap: 16 }}>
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

          {step < TOTAL_STEPS - 1 ? (
            <Pressable
              onPress={handleNext}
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
                Continue
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  )
}

function MiniMetric({
  label,
  value,
  palette,
  accent = false,
}: {
  label: string
  value: string
  palette: (typeof OWODA_COLORS)['light'] | (typeof OWODA_COLORS)['dark']
  accent?: boolean
}) {
  return (
    <View style={{ flex: 1, backgroundColor: palette.subtle, borderRadius: 12, padding: 10 }}>
      <Text style={{ fontSize: 10, color: palette.muted }}>{label}</Text>
      <Text
        style={[
          TABULAR_NUMS,
          { fontSize: 13, fontWeight: '700', color: accent ? palette.accent : palette.ink, marginTop: 2 },
        ]}
      >
        {value}
      </Text>
    </View>
  )
}

function RoleChoiceCard({
  selected,
  icon,
  title,
  desc,
  palette,
  onPress,
}: {
  selected: boolean
  icon: keyof typeof Ionicons.glyphMap
  title: string
  desc: string
  palette: (typeof OWODA_COLORS)['light'] | (typeof OWODA_COLORS)['dark']
  onPress: () => void
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          backgroundColor: palette.surface,
          borderRadius: 18,
          padding: 16,
          borderWidth: selected ? 1.5 : 1,
          borderColor: selected ? palette.accent : palette.hairline,
          flexDirection: 'row',
          gap: 12,
          alignItems: 'flex-start',
        },
        pressed && PRESS_FEEDBACK,
      ]}
    >
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: 12,
          backgroundColor: selected ? palette.accentSoft : palette.subtle,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={icon} size={19} color={selected ? palette.accent : palette.muted} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={{ fontSize: 14, fontWeight: '700', color: palette.ink }}>{title}</Text>
        <Text style={{ fontSize: 12, lineHeight: 18, color: palette.muted }}>{desc}</Text>
      </View>
      <Ionicons
        name={selected ? 'checkmark-circle' : 'ellipse-outline'}
        size={20}
        color={selected ? palette.accent : palette.hairline}
      />
    </Pressable>
  )
}
