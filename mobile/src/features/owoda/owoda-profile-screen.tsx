import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Clipboard from 'expo-clipboard'
import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { useToast } from 'heroui-native/toast'
import { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { ShellUiThemeSwitcher } from '@/features/shell/ui/shell-ui-theme-switcher'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { formatError } from '@/features/wallet/util/format-error'
import { getApiBaseUrl, owodaApi } from './data-access/owoda-api'
import {
  setBusinessInfo,
  setHasSeenHomeTips,
  setOnboardingCompleted,
  setSoundboxEnabled,
  useBusinessInfo,
  useSoundboxEnabled,
} from './data-access/owoda-store'
import {
  clusterIdToMode,
  useResolveSkrAddressBackend,
  useUpdateWalletProfile,
  useWalletProfile,
} from './data-access/use-owoda-queries'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { FeedbackModal } from './ui/feedback-modal'
import { ModeTogglePill } from './ui/mode-toggle-pill'
import { OWODA_COLORS } from './ui/owoda-tokens'
import { ReceiveAddressModal } from './ui/receive-address-modal'
import { speakSoundboxTest } from './util/soundbox'

export function OwodaProfileScreen() {
  const { account, connect, disconnect, signIn } = useMobileWallet()
  const { cluster } = useAppCluster()
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const { toast } = useToast()

  const address = account?.address?.toString()

  const storedBiz = useBusinessInfo()
  const soundboxEnabled = useSoundboxEnabled()
  const [bizNameDraft, setBizNameDraft] = useState<string | null>(null)
  const [bizCategoryDraft, setBizCategoryDraft] = useState<string | null>(null)
  const [verifyingSgt, setVerifyingSgt] = useState(false)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [receiveOpen, setReceiveOpen] = useState(false)
  const clusterMode = clusterIdToMode(cluster.id)

  const profileQuery = useWalletProfile(address)
  const skrQuery = useResolveSkrAddressBackend(address)
  const updateProfile = useUpdateWalletProfile(address)

  const bizName = bizNameDraft ?? profileQuery.data?.profile.businessName ?? storedBiz.businessName
  const bizCategory =
    bizCategoryDraft ?? profileQuery.data?.profile.businessCategory ?? storedBiz.businessCategory

  async function handleSaveBusiness() {
    const cleanName = bizName.trim() || 'Owoda Merchant'
    const cleanCat = bizCategory.trim() || 'Retail'
    setBusinessInfo(cleanName, cleanCat)
    setBizNameDraft(null)
    setBizCategoryDraft(null)
    if (address) {
      try {
        await updateProfile.mutateAsync({ businessName: cleanName, businessCategory: cleanCat })
      } catch (err) {
        toast.show({
          label: 'Saved on device',
          description: `Sync pending: ${formatError(err)}`,
          variant: 'warning',
          placement: 'bottom',
        })
        return
      }
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    toast.show({
      label: 'Merchant profile updated',
      description: `Invoices will now display "${cleanName}".`,
      variant: 'success',
      placement: 'bottom',
    })
  }

  async function handleVerifySeekerSgt() {
    if (!account || !address) return
    setVerifyingSgt(true)
    try {
      const issued = await owodaApi.requestSiwsNonce()
      const output = await signIn({
        ...issued,
        address,
      })

      const res = await owodaApi.verifySiwsSgt({
        address,
        nonce: issued.nonce,
        signature: Array.from(output.signature),
        signedMessage: Array.from(output.signedMessage),
      })

      void profileQuery.refetch()
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      toast.show({
        label: res.sgtVerified ? 'Seeker Genesis Verified' : 'Wallet Signature Verified',
        description: res.sgtVerified
          ? `Found ${res.sgtMints.length} SGT mint(s). Verified Seeker badge active.`
          : 'Ownership verified via SIWS. No Seeker Genesis Token found on mainnet.',
        variant: res.sgtVerified ? 'success' : 'default',
        placement: 'bottom',
      })
    } catch (err) {
      toast.show({
        label: 'Verification failed',
        description: formatError(err),
        variant: 'danger',
        placement: 'bottom',
      })
    } finally {
      setVerifyingSgt(false)
    }
  }

  function confirmDisconnect() {
    Alert.alert('Disconnect wallet?', 'You can reconnect anytime through Mobile Wallet Adapter.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Disconnect',
        style: 'destructive',
        onPress: () => void disconnect(),
      },
    ])
  }

  const sgtVerified = Boolean(profileQuery.data?.profile.sgtVerified)
  const skrDomain = skrQuery.data?.domain ?? profileQuery.data?.profile.skrDomain

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.canvas }}
      contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 10, paddingBottom: 36, gap: 20 }}
    >
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 22, fontWeight: '800', letterSpacing: -0.6, color: palette.ink }}>
          Profile
        </Text>
        <ModeTogglePill
          onChange={(nextMode) => {
            if (address) updateProfile.mutate({ mode: nextMode })
          }}
        />
      </View>

      {/* Wallet Identity Hero */}
      <View
        style={{
          backgroundColor: palette.surface,
          borderRadius: 20,
          padding: 18,
          gap: 14,
          borderWidth: 1,
          borderColor: palette.hairline,
        }}
      >
        {account && address ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: palette.positive }} />
                <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted }}>
                  Connected Wallet
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: sgtVerified ? palette.accentSoft : palette.subtle,
                  paddingHorizontal: 9,
                  paddingVertical: 3,
                  borderRadius: 999,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Ionicons
                  name={sgtVerified ? 'shield-checkmark' : 'phone-portrait-outline'}
                  size={11}
                  color={sgtVerified ? palette.accent : palette.muted}
                />
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: '700',
                    color: sgtVerified ? palette.accent : palette.muted,
                  }}
                >
                  {sgtVerified ? 'Verified Seeker' : 'Standard Android'}
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={{ fontSize: 18, fontWeight: '800', color: palette.ink }}>
                  {skrDomain ? skrDomain : ellipsify(address, 8)}
                </Text>
                <Text
                  selectable
                  style={{ fontFamily: 'monospace', fontSize: 11, color: palette.muted, marginTop: 2 }}
                  numberOfLines={1}
                >
                  {address}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pressable
                  onPress={() => {
                    void Haptics.selectionAsync()
                    setReceiveOpen(true)
                  }}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    backgroundColor: palette.subtle,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name="qr-code-outline" size={16} color={palette.ink} />
                </Pressable>
                <Pressable
                  onPress={async () => {
                    await Clipboard.setStringAsync(address)
                    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
                    toast.show({
                      label: 'Address copied',
                      description: 'Paste it anywhere to receive SOL or USDC.',
                      variant: 'success',
                      placement: 'bottom',
                    })
                  }}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    backgroundColor: palette.subtle,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name="copy-outline" size={16} color={palette.ink} />
                </Pressable>
              </View>
            </View>

            <Pressable
              onPress={confirmDisconnect}
              style={{
                borderTopWidth: 1,
                borderTopColor: palette.hairline,
                paddingTop: 12,
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: palette.danger }}>
                Disconnect Wallet
              </Text>
            </Pressable>
          </>
        ) : (
          <View style={{ gap: 12 }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: palette.ink }}>
              No wallet connected
            </Text>
            <WalletUiConnectButton connect={connect}>Connect Solana Wallet</WalletUiConnectButton>
          </View>
        )}
      </View>

      {/* Dedicated Seeker Genesis Token (SGT) Verification Card */}
      {account && address ? (
        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 20,
            padding: 18,
            gap: 12,
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: palette.accentSoft,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="finger-print" size={19} color={palette.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: palette.ink }}>
                Seeker Genesis Token (SGT)
              </Text>
              <Text style={{ fontSize: 12, color: palette.muted, marginTop: 1 }}>
                Verify your Seeker phone to unlock 0% Merchant POS fees and a Verified Seeker badge.
              </Text>
            </View>
          </View>
          <Pressable
            disabled={verifyingSgt}
            onPress={() => void handleVerifySeekerSgt()}
            style={{
              backgroundColor: sgtVerified ? palette.subtle : palette.accent,
              borderRadius: 13,
              paddingVertical: 12,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {verifyingSgt ? (
              <ActivityIndicator color={sgtVerified ? palette.ink : '#FFFFFF'} />
            ) : (
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '700',
                  color: sgtVerified ? palette.ink : '#FFFFFF',
                }}
              >
                {sgtVerified ? 'Re-Verify Seeker Ownership' : 'Verify Seeker Ownership'}
              </Text>
            )}
          </Pressable>
        </View>
      ) : null}

      {/* Transparent Plan & Fee Schedule */}
      <View style={{ gap: 10 }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: palette.muted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
          Plan &amp; Fees
        </Text>
        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 18,
            padding: 16,
            gap: 11,
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 13, color: palette.muted }}>P2P Send ₦ &amp; Split Bill</Text>
            <Text style={{ fontSize: 13, fontWeight: '700', color: palette.positive }}>Free</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 13, color: palette.muted }}>Owoda Save (SafeLock &amp; Target)</Text>
            <Text style={{ fontSize: 13, fontWeight: '700', color: palette.positive }}>Free</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 13, color: palette.muted }}>Merchant POS Settlement</Text>
            <Text style={{ fontSize: 13, fontWeight: '700', color: sgtVerified ? palette.positive : palette.ink }}>
              {sgtVerified ? '0% · Seeker SGT' : '0.25% (cap ₦500)'}
            </Text>
          </View>
          <Text
            style={{
              fontSize: 11,
              color: palette.muted,
              lineHeight: 16,
              borderTopWidth: 1,
              borderTopColor: palette.hairline,
              paddingTop: 10,
            }}
          >
            Non-custodial settlement settled atomically on Solana Devnet. Verified Seeker Genesis Token merchants enjoy 0% POS fees.
          </Text>
        </View>
      </View>

      {/* Merchant Business Profile */}
      <View style={{ gap: 10 }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: palette.muted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
          Merchant Profile
        </Text>
        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 18,
            padding: 16,
            gap: 12,
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted }}>Business Name</Text>
            <TextInput
              value={bizName}
              onChangeText={setBizNameDraft}
              placeholder="e.g. Kemi's Kitchen"
              placeholderTextColor={palette.muted}
              style={{
                backgroundColor: palette.subtle,
                borderRadius: 12,
                paddingHorizontal: 13,
                paddingVertical: 10,
                fontSize: 14,
                color: palette.ink,
              }}
            />
          </View>
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted }}>Category</Text>
            <TextInput
              value={bizCategory}
              onChangeText={setBizCategoryDraft}
              placeholder="e.g. Restaurant, Fashion, Freelance"
              placeholderTextColor={palette.muted}
              style={{
                backgroundColor: palette.subtle,
                borderRadius: 12,
                paddingHorizontal: 13,
                paddingVertical: 10,
                fontSize: 14,
                color: palette.ink,
              }}
            />
          </View>
          <Pressable
            disabled={updateProfile.isPending}
            onPress={() => void handleSaveBusiness()}
            style={{
              backgroundColor: palette.ink,
              borderRadius: 12,
              paddingVertical: 12,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: '700', color: palette.surface }}>
              Save Merchant Details
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Grouped Banking-Style App Settings */}
      <View style={{ gap: 10 }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: palette.muted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
          Preferences
        </Text>
        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 18,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          <Pressable
            onPress={() => router.push('/settings/cluster')}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 16,
              paddingVertical: 14,
              borderBottomWidth: 1,
              borderBottomColor: palette.hairline,
            }}
          >
            <View>
              <Text style={{ fontSize: 14, fontWeight: '600', color: palette.ink }}>Network</Text>
              <Text style={{ fontSize: 12, color: palette.muted, marginTop: 1 }}>{cluster.label}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={palette.muted} />
          </Pressable>

          <View
            style={{
              paddingHorizontal: 16,
              paddingVertical: 14,
              gap: 10,
              borderBottomWidth: 1,
              borderBottomColor: palette.hairline,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '600', color: palette.ink }}>
                  Owoda SoundBox (Voice Alerts)
                </Text>
                <Text style={{ fontSize: 12, color: palette.muted, marginTop: 1 }}>
                  Announce confirmed POS Naira payments out loud
                </Text>
              </View>
              <Switch
                value={soundboxEnabled}
                onValueChange={(v) => {
                  void Haptics.selectionAsync()
                  setSoundboxEnabled(v)
                  toast.show({
                    label: v ? 'SoundBox enabled' : 'SoundBox muted',
                    description: v
                      ? 'Confirmed POS payments will be announced out loud.'
                      : 'Voice announcements are paused.',
                    variant: 'success',
                    placement: 'bottom',
                  })
                }}
                trackColor={{ true: palette.accent, false: palette.hairline }}
              />
            </View>
            <Pressable
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
                speakSoundboxTest()
              }}
              style={{
                alignSelf: 'flex-start',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                backgroundColor: palette.accentSoft,
                paddingHorizontal: 12,
                paddingVertical: 7,
                borderRadius: 999,
              }}
            >
              <Ionicons name="volume-high-outline" size={14} color={palette.accent} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: palette.accent }}>
                Test Voice Announcement
              </Text>
            </Pressable>
          </View>

          <View
            style={{
              paddingHorizontal: 16,
              paddingVertical: 14,
              gap: 10,
              borderBottomWidth: 1,
              borderBottomColor: palette.hairline,
            }}
          >
            <Text style={{ fontSize: 14, fontWeight: '600', color: palette.ink }}>Appearance</Text>
            <ShellUiThemeSwitcher />
          </View>

          <Pressable
            onPress={() => {
              void Haptics.selectionAsync()
              setHasSeenHomeTips(false)
              toast.show({
                label: 'Quick tips restored',
                description: 'Open the Home tab to view the first-time quick tips.',
                variant: 'success',
                placement: 'bottom',
              })
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 16,
              paddingVertical: 14,
              borderBottomWidth: 1,
              borderBottomColor: palette.hairline,
            }}
          >
            <View>
              <Text style={{ fontSize: 14, fontWeight: '600', color: palette.ink }}>
                Show Quick Tips Again
              </Text>
              <Text style={{ fontSize: 12, color: palette.muted, marginTop: 1 }}>
                Re-enable the helpful Home screen quick guide
              </Text>
            </View>
            <Ionicons name="bulb-outline" size={18} color={palette.accent} />
          </Pressable>

          <Pressable
            onPress={() => {
              void Haptics.selectionAsync()
              setFeedbackOpen(true)
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 16,
              paddingVertical: 14,
              borderBottomWidth: 1,
              borderBottomColor: palette.hairline,
            }}
          >
            <View>
              <Text style={{ fontSize: 14, fontWeight: '600', color: palette.ink }}>
                Send Feedback / Report a Bug
              </Text>
              <Text style={{ fontSize: 12, color: palette.muted, marginTop: 1 }}>
                Share ideas, bugs, or join our Mainnet waitlist
              </Text>
            </View>
            <Ionicons name="chatbubble-ellipses-outline" size={18} color={palette.accent} />
          </Pressable>

          <Pressable
            onPress={() => {
              void Haptics.selectionAsync()
              setOnboardingCompleted(false)
            }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 16,
              paddingVertical: 14,
              borderBottomWidth: 1,
              borderBottomColor: palette.hairline,
            }}
          >
            <View>
              <Text style={{ fontSize: 14, fontWeight: '600', color: palette.ink }}>
                Replay Welcome Guide
              </Text>
              <Text style={{ fontSize: 12, color: palette.muted, marginTop: 1 }}>
                Review Owoda onboarding &amp; role setup
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={palette.muted} />
          </Pressable>

          <View style={{ paddingHorizontal: 16, paddingVertical: 13, gap: 2 }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: palette.muted }}>
              Market Data Server
            </Text>
            <Text style={{ fontFamily: 'monospace', fontSize: 11, color: palette.ink }}>
              {getApiBaseUrl()}
            </Text>
          </View>
        </View>
      </View>

      <CoinGeckoAttribution />
      <FeedbackModal visible={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
      {address ? (
        <ReceiveAddressModal
          visible={receiveOpen}
          address={address}
          skrDomain={skrDomain}
          clusterMode={clusterMode}
          onClose={() => setReceiveOpen(false)}
        />
      ) : null}
    </ScrollView>
  )
}
