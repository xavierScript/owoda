import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { ShellUiThemeSwitcher } from '@/features/shell/ui/shell-ui-theme-switcher'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { formatError } from '@/features/wallet/util/format-error'
import { getApiBaseUrl, owodaApi } from './data-access/owoda-api'
import { setBusinessInfo, useBusinessInfo } from './data-access/owoda-store'
import {
  useResolveSkrAddressBackend,
  useUpdateWalletProfile,
  useWalletProfile,
} from './data-access/use-owoda-queries'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { ModeTogglePill } from './ui/mode-toggle-pill'

export function OwodaProfileScreen() {
  const { account, connect, disconnect, signIn } = useMobileWallet()
  const { cluster } = useAppCluster()
  const address = account?.address?.toString()

  const storedBiz = useBusinessInfo()
  const [bizNameDraft, setBizNameDraft] = useState<string | null>(null)
  const [bizCategoryDraft, setBizCategoryDraft] = useState<string | null>(null)
  const [verifyingSgt, setVerifyingSgt] = useState(false)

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
        Alert.alert('Saved locally', `Could not sync to backend: ${formatError(err)}`)
        return
      }
    }
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    Alert.alert('Business Profile Saved', `Merchant invoices will display "${cleanName}".`)
  }

  // Official two-half Seeker Genesis Token verification:
  // 1. Server issues single-use SIWS payload pinned to solana:mainnet
  // 2. Wallet signs via MWA signIn()
  // 3. Server verifies Ed25519 signature + checks Token-2022 SGT mints via @solana-mobile/skr-genesis-token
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
      Alert.alert(
        res.sgtVerified ? 'Seeker Genesis Verified!' : 'Wallet Verified (No SGT Found)',
        res.sgtVerified
          ? `Verified ${res.sgtMints.length} Seeker Genesis Token(s). Your Owoda Merchant & Buyer profile now carries the Verified Seeker badge.`
          : 'Your SIWS wallet ownership signature passed, and no Seeker Genesis Token was found on Solana mainnet for this wallet.',
      )
    } catch (err) {
      Alert.alert('Seeker Verification Failed', formatError(err))
    } finally {
      setVerifyingSgt(false)
    }
  }

  const sgtVerified = Boolean(profileQuery.data?.profile.sgtVerified)
  const skrDomain = skrQuery.data?.domain ?? profileQuery.data?.profile.skrDomain

  return (
    <ScrollView
      className="flex-1 bg-neutral-50 dark:bg-[#060A08]"
      contentContainerClassName="gap-5 px-4 pb-10 pt-3"
    >
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="text-2xl font-extrabold text-neutral-900 dark:text-white">Profile</Text>
          <Text className="text-xs text-neutral-500">Wallet, Seeker ID, and Merchant settings</Text>
        </View>
        <ModeTogglePill
          onChange={(nextMode) => {
            if (address) updateProfile.mutate({ mode: nextMode })
          }}
        />
      </View>

      {/* Wallet Card */}
      <View className="gap-3 rounded-3xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
        <View className="flex-row items-center justify-between">
          <Text className="text-xs font-semibold uppercase text-neutral-500">Solana Wallet (MWA)</Text>
          {sgtVerified ? (
            <View className="flex-row items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5">
              <Ionicons name="shield-checkmark" size={11} color="#FFF" />
              <Text className="text-[10px] font-bold text-white">Verified Seeker</Text>
            </View>
          ) : null}
        </View>

        {account && address ? (
          <>
            <View>
              <Text className="text-lg font-extrabold text-neutral-900 dark:text-white">
                {skrDomain ? skrDomain : ellipsify(address, 8)}
              </Text>
              <Text className="font-mono text-xs text-neutral-500">{address}</Text>
            </View>
            <View className="flex-row gap-2.5 pt-1">
              <Pressable
                disabled={verifyingSgt}
                onPress={() => void handleVerifySeekerSgt()}
                className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-3"
              >
                {verifyingSgt ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Ionicons name="finger-print" size={16} color="#FFFFFF" />
                )}
                <Text className="text-xs font-bold text-white">
                  {sgtVerified ? 'Re-Verify Seeker SGT' : 'Verify Seeker (SGT)'}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => void disconnect()}
                className="items-center justify-center rounded-xl border border-red-300 px-4 py-3 dark:border-red-900"
              >
                <Text className="text-xs font-bold text-red-600 dark:text-red-400">Disconnect</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <WalletUiConnectButton connect={connect}>Connect Wallet</WalletUiConnectButton>
        )}
      </View>

      {/* Merchant Business Profile */}
      <View className="gap-3 rounded-3xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
        <Text className="text-sm font-bold text-neutral-900 dark:text-white">
          Merchant Business Profile
        </Text>
        <Text className="text-xs text-neutral-500">
          Shown on your Naira QR checkout invoices and verified Solana receipts.
        </Text>
        <TextInput
          value={bizName}
          onChangeText={setBizNameDraft}
          placeholder="Business name (e.g. Mama Put Victoria Island)"
          placeholderTextColor="#9CA3AF"
          className="rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-3 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
        />
        <TextInput
          value={bizCategory}
          onChangeText={setBizCategoryDraft}
          placeholder="Category (e.g. Restaurant, Fashion, Freelance)"
          placeholderTextColor="#9CA3AF"
          className="rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-3 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
        />
        <Pressable
          disabled={updateProfile.isPending}
          onPress={() => void handleSaveBusiness()}
          className="items-center rounded-xl bg-neutral-900 py-3 dark:bg-emerald-600"
        >
          <Text className="text-xs font-bold text-white">Save Merchant Profile</Text>
        </Pressable>
      </View>

      {/* Network & Appearance */}
      <View className="gap-3 rounded-3xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
        <Text className="text-sm font-bold text-neutral-900 dark:text-white">Network &amp; App</Text>
        <Pressable
          onPress={() => router.push('/settings/cluster')}
          className="flex-row items-center justify-between rounded-2xl bg-neutral-100 px-4 py-3.5 dark:bg-neutral-800"
        >
          <View>
            <Text className="text-xs font-semibold text-neutral-900 dark:text-white">Solana Cluster</Text>
            <Text className="text-[11px] text-neutral-500">{cluster.label} ({cluster.id})</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#6B7280" />
        </Pressable>

        <View className="gap-1.5 pt-1">
          <Text className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">Theme</Text>
          <ShellUiThemeSwitcher />
        </View>

        <View className="rounded-xl bg-neutral-100 p-3 dark:bg-neutral-800">
          <Text className="text-[10px] font-semibold uppercase text-neutral-500">
            Backend Proxy Endpoint (No Keys in APK)
          </Text>
          <Text className="mt-0.5 font-mono text-xs text-neutral-800 dark:text-neutral-200">
            {getApiBaseUrl()}
          </Text>
        </View>
      </View>

      <CoinGeckoAttribution />
    </ScrollView>
  )
}
