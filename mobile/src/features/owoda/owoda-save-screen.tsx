import Ionicons from '@expo/vector-icons/Ionicons'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { useToast } from 'heroui-native/toast'
import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { formatError } from '@/features/wallet/util/format-error'
import type { SavingsPotRecord } from './data-access/owoda-api'
import { useHideBalances } from './data-access/owoda-store'
import {
  clusterIdToMode,
  useCoreMarketRates,
  useCreateSavingsPot,
  useDeleteSavingsPot,
  useRecordSavingsDeposit,
  useSavingsPots,
} from './data-access/use-owoda-queries'
import { ActionSuccessModal, type ActionSuccessPayload } from './ui/action-success-modal'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { NairaAmount } from './ui/naira-amount'
import { OWODA_COLORS, PRESS_FEEDBACK, TABULAR_NUMS, cardElevation } from './ui/owoda-tokens'
import { SkeletonBox, SkeletonListRows } from './ui/skeleton'
import { TokenAvatar } from './ui/token-avatar'
import { executeDirectTransfer } from './util/execute-direct-transfer'
import { formatNgn, formatPct } from './util/format-ngn'
import {
  scheduleWeeklySavingsReminder,
  triggerLocalNotification,
} from './util/register-push-notifications'
import {
  SAFELOCK_PROGRAM_ID,
  executeCreateSafeLock,
  executeDepositSafeLock,
  executeWithdrawSafeLock,
  fetchUserSafeLocks,
  type OnChainSafeLock,
} from './util/safelock-program'

const LOCK_DURATIONS: { label: string; seconds: number; badge?: string }[] = [
  { label: '1 min', seconds: 60, badge: 'Demo' },
  { label: '7 days', seconds: 7 * 86_400 },
  { label: '30 days', seconds: 30 * 86_400 },
  { label: '90 days', seconds: 90 * 86_400 },
  { label: '180 days', seconds: 180 * 86_400 },
]

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const SAFELOCK_PRESETS = [10_000, 25_000, 50_000, 100_000]
const TARGET_GOAL_PRESETS = [100_000, 250_000, 500_000, 1_000_000]

function formatCountdown(remainingSeconds: number): string {
  if (remainingSeconds <= 0) return 'Unlocked'
  const days = Math.floor(remainingSeconds / 86_400)
  const hours = Math.floor((remainingSeconds % 86_400) / 3600)
  const mins = Math.floor((remainingSeconds % 3600) / 60)
  const secs = remainingSeconds % 60
  if (days > 0) return `${days}d ${hours}h left`
  if (hours > 0) return `${hours}h ${mins}m left`
  if (mins > 0) return `${mins}m ${secs}s left`
  return `${secs}s left`
}

export function OwodaSaveScreen() {
  const { account, connect } = useMobileWallet()
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light

  const [tab, setTab] = useState<'SAFELOCK' | 'TARGET'>('SAFELOCK')

  if (!account) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: palette.canvas }}
        contentContainerStyle={{ padding: 18, gap: 16 }}
      >
        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 20,
            padding: 20,
            gap: 12,
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: '800', color: palette.ink }}>
            Save in Crypto, Track in Naira
          </Text>
          <Text style={{ fontSize: 13, color: palette.muted, lineHeight: 19 }}>
            Connect your Solana wallet to time-lock SOL in non-custodial on-chain SafeLock vaults or build goal-based Target Save pots powered by live CoinGecko NGN rates.
          </Text>
          <WalletUiConnectButton connect={connect}>Connect Solana Wallet</WalletUiConnectButton>
        </View>
      </ScrollView>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: palette.canvas }}>
      <View style={{ paddingHorizontal: 18, paddingTop: 10, paddingBottom: 12, gap: 10 }}>
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: palette.subtle,
            borderRadius: 14,
            padding: 3,
          }}
        >
          <Pressable
            onPress={() => {
              void Haptics.selectionAsync()
              setTab('SAFELOCK')
            }}
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              paddingVertical: 9,
              borderRadius: 11,
              backgroundColor: tab === 'SAFELOCK' ? palette.surface : 'transparent',
            }}
          >
            <Ionicons
              name="lock-closed-outline"
              size={14}
              color={tab === 'SAFELOCK' ? palette.accent : palette.muted}
            />
            <Text
              style={{
                fontSize: 12,
                fontWeight: tab === 'SAFELOCK' ? '700' : '500',
                color: tab === 'SAFELOCK' ? palette.ink : palette.muted,
              }}
            >
              SafeLock (On-Chain)
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              void Haptics.selectionAsync()
              setTab('TARGET')
            }}
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              paddingVertical: 9,
              borderRadius: 11,
              backgroundColor: tab === 'TARGET' ? palette.surface : 'transparent',
            }}
          >
            <Ionicons
              name="flag-outline"
              size={14}
              color={tab === 'TARGET' ? palette.accent : palette.muted}
            />
            <Text
              style={{
                fontSize: 12,
                fontWeight: tab === 'TARGET' ? '700' : '500',
                color: tab === 'TARGET' ? palette.ink : palette.muted,
              }}
            >
              Target Save
            </Text>
          </Pressable>
        </View>
      </View>

      {tab === 'SAFELOCK' ? <SafeLockSubView /> : <TargetSaveSubView />}
    </View>
  )
}

function SafeLockSubView() {
  const { account, getTransactionSigner } = useMobileWallet()
  const { client, cluster } = useAppCluster()
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const insets = useSafeAreaInsets()
  const { toast } = useToast()
  const qc = useQueryClient()

  const hideBalances = useHideBalances()
  const address = account?.address?.toString()
  const clusterMode = clusterIdToMode(cluster.id)
  const isDevnet = clusterMode === 'devnet'

  const ratesQuery = useCoreMarketRates()
  const solRate = ratesQuery.data?.tokens.find((t) => t.symbol === 'SOL')
  const solPriceNgn = solRate?.priceNgn ?? 0

  const vaultsQuery = useQuery({
    queryKey: ['owoda', 'safelocks', address, clusterMode],
    queryFn: () => fetchUserSafeLocks(client, address!),
    enabled: Boolean(address && isDevnet),
    staleTime: 10_000,
    refetchInterval: 30_000,
  })

  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000))
  const [createOpen, setCreateOpen] = useState(false)
  const [labelInput, setLabelInput] = useState('House Rent')
  const [depositNgnStr, setDepositNgnStr] = useState('25000')
  const [targetNgnStr, setTargetNgnStr] = useState('250000')
  const [durationSec, setDurationSec] = useState<number>(60)
  const [submitting, setSubmitting] = useState(false)

  const [topUpVault, setTopUpVault] = useState<OnChainSafeLock | null>(null)
  const [topUpNgnStr, setTopUpNgnStr] = useState('10000')
  const [busyPda, setBusyPda] = useState<string | null>(null)
  const [successModal, setSuccessModal] = useState<ActionSuccessPayload | null>(null)

  useEffect(() => {
    const timer = setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000)
    return () => clearInterval(timer)
  }, [])

  const vaults = vaultsQuery.data ?? []
  const totalLockedSol = vaults.reduce((acc, v) => acc + Number(v.depositedLamports) / 1e9, 0)
  const totalLockedNgn = totalLockedSol * solPriceNgn

  const depositNgn = Number(depositNgnStr.replace(/,/g, '')) || 0
  const initialSol = solPriceNgn > 0 ? depositNgn / solPriceNgn : 0

  async function handleCreateVault() {
    if (!account || !isDevnet) return
    if (!labelInput.trim()) {
      toast.show({
        label: 'Enter a vault name',
        description: 'Give your SafeLock a label (e.g. House Rent, Tuition).',
        variant: 'warning',
        placement: 'bottom',
      })
      return
    }
    if (depositNgn <= 0 || initialSol <= 0) {
      toast.show({
        label: 'Enter a valid amount',
        description: 'Initial deposit must be greater than ₦0.',
        variant: 'warning',
        placement: 'bottom',
      })
      return
    }

    const initialLamports = BigInt(Math.max(1_000_000, Math.round(initialSol * 1e9)))
    const targetNgn = Number(targetNgnStr.replace(/,/g, '')) || depositNgn
    const unlockAtSeconds = Math.floor(Date.now() / 1000) + durationSec

    setSubmitting(true)
    try {
      const res = await executeCreateSafeLock({
        account,
        client,
        getTransactionSigner,
        label: labelInput.trim(),
        targetNgn,
        unlockAtSeconds,
        initialLamports,
      })

      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      void triggerLocalNotification(
        `SafeLock Created: ${labelInput.trim()}`,
        `Locked ${(Number(initialLamports) / 1e9).toFixed(4)} SOL on Solana Devnet.`,
      )
      setCreateOpen(false)
      void qc.invalidateQueries({ queryKey: ['owoda', 'safelocks'] })
      void qc.invalidateQueries({ queryKey: ['owoda', 'portfolio'] })
      setSuccessModal({
        title: 'SafeLock Vault Active!',
        amountLabel: formatNgn(depositNgn),
        subtitle: `"${labelInput.trim()}" (${ellipsify(res.vaultPda, 5)}) is now time-locked on Solana.`,
      })
    } catch (err) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
      toast.show({
        label: 'Could not create SafeLock',
        description: formatError(err),
        variant: 'danger',
        placement: 'bottom',
      })
    } finally {
      setSubmitting(false)
    }
  }

  async function handleTopUpVault() {
    if (!account || !topUpVault) return
    const ngn = Number(topUpNgnStr.replace(/,/g, '')) || 0
    const sol = solPriceNgn > 0 ? ngn / solPriceNgn : 0
    if (ngn <= 0 || sol <= 0) {
      toast.show({
        label: 'Enter a valid top-up',
        description: 'Top-up amount must be greater than ₦0.',
        variant: 'warning',
        placement: 'bottom',
      })
      return
    }

    const lamportsToAdd = BigInt(Math.max(1_000_000, Math.round(sol * 1e9)))
    setSubmitting(true)
    try {
      await executeDepositSafeLock({
        account,
        client,
        getTransactionSigner,
        vaultPda: topUpVault.pda,
        amountLamports: lamportsToAdd,
      })
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      const toppedLabel = topUpVault.label
      setTopUpVault(null)
      void qc.invalidateQueries({ queryKey: ['owoda', 'safelocks'] })
      void qc.invalidateQueries({ queryKey: ['owoda', 'portfolio'] })
      setSuccessModal({
        title: 'SafeLock Topped Up!',
        amountLabel: formatNgn(ngn),
        subtitle: `Added ${(Number(lamportsToAdd) / 1e9).toFixed(4)} SOL to "${toppedLabel}".`,
      })
    } catch (err) {
      toast.show({
        label: 'Top-up failed',
        description: formatError(err),
        variant: 'danger',
        placement: 'bottom',
      })
    } finally {
      setSubmitting(false)
    }
  }

  async function handleWithdrawVault(vault: OnChainSafeLock) {
    if (!account) return
    const remaining = vault.unlockAt - nowSec
    if (remaining > 0) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
      toast.show({
        label: 'Vault is time-locked',
        description: `Time-lock is enforced on-chain (${formatCountdown(remaining)}). Nobody can withdraw early.`,
        variant: 'warning',
        placement: 'bottom',
      })
      return
    }

    setBusyPda(vault.pda)
    try {
      await executeWithdrawSafeLock({
        account,
        client,
        getTransactionSigner,
        vaultPda: vault.pda,
      })
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      void triggerLocalNotification(
        `SafeLock Unlocked: ${vault.label}`,
        `Full locked SOL has been returned to your wallet.`,
      )
      void qc.invalidateQueries({ queryKey: ['owoda', 'safelocks'] })
      void qc.invalidateQueries({ queryKey: ['owoda', 'portfolio'] })
      const withdrawnSol = Number(vault.depositedLamports) / 1e9
      setSuccessModal({
        title: 'SafeLock Withdrawn!',
        amountLabel: solPriceNgn > 0 ? formatNgn(withdrawnSol * solPriceNgn) : `${withdrawnSol.toFixed(4)} SOL`,
        subtitle: `"${vault.label}" closed and your full SOL balance was returned to your wallet.`,
      })
    } catch (err) {
      toast.show({
        label: 'Withdraw failed',
        description: formatError(err),
        variant: 'danger',
        placement: 'bottom',
      })
    } finally {
      setBusyPda(null)
    }
  }

  return (
    <>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 36, gap: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={vaultsQuery.isRefetching}
            onRefresh={() => {
              void ratesQuery.refetch()
              if (isDevnet) void vaultsQuery.refetch()
            }}
            tintColor={palette.accent}
          />
        }
      >
        {/* SafeLock Hero Summary */}
        <View
          style={[
            {
              backgroundColor: palette.surface,
              borderRadius: 22,
              padding: 20,
              gap: 14,
              borderWidth: 1,
              borderColor: palette.hairline,
            },
            cardElevation(isDark),
          ]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="shield-checkmark" size={15} color={palette.accent} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: palette.muted }}>
                SafeLock Vaults
              </Text>
            </View>
            <Pressable
              onPress={() =>
                void Linking.openURL(
                  `https://explorer.solana.com/address/${String(SAFELOCK_PROGRAM_ID)}?cluster=devnet`,
                )
              }
              style={{
                backgroundColor: palette.subtle,
                paddingHorizontal: 9,
                paddingVertical: 4,
                borderRadius: 999,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Text style={{ fontFamily: 'monospace', fontSize: 10, color: palette.ink }}>
                {ellipsify(String(SAFELOCK_PROGRAM_ID), 4)}
              </Text>
              <Ionicons name="open-outline" size={11} color={palette.muted} />
            </Pressable>
          </View>

          <View style={{ gap: 4 }}>
            <NairaAmount
              amount={totalLockedNgn}
              size="xl"
              color={palette.ink}
              masked={hideBalances}
            />
            <Text style={[TABULAR_NUMS, { fontSize: 12, color: palette.muted }]}>
              {hideBalances ? '•••• SOL' : `${totalLockedSol.toFixed(4)} SOL`} locked across{' '}
              {vaults.length} active vault{vaults.length === 1 ? '' : 's'} · 100% self-custody
            </Text>
          </View>

          {!isDevnet ? (
            <View
              style={{
                backgroundColor: palette.subtle,
                borderRadius: 14,
                padding: 13,
                gap: 8,
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: '700', color: palette.ink }}>
                SafeLock vaults run on Solana Devnet
              </Text>
              <Text style={{ fontSize: 11, color: palette.muted, lineHeight: 16 }}>
                Switch your network to Devnet in Profile to create or manage SafeLock vaults.
              </Text>
              <Pressable
                onPress={() => router.push('/settings/cluster')}
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: palette.ink,
                  paddingHorizontal: 12,
                  paddingVertical: 7,
                  borderRadius: 999,
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: '700', color: palette.surface }}>
                  Switch Cluster →
                </Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => {
                void Haptics.selectionAsync()
                setCreateOpen(true)
              }}
              style={({ pressed }) => [
                {
                  backgroundColor: palette.accent,
                  borderRadius: 14,
                  paddingVertical: 13,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 7,
                },
                pressed && PRESS_FEEDBACK,
              ]}
            >
              <Ionicons name="lock-closed" size={16} color="#FFFFFF" />
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>
                New On-Chain SafeLock
              </Text>
            </Pressable>
          )}
        </View>

        {/* Active On-Chain Vaults */}
        {isDevnet ? (
          <View style={{ gap: 10 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>
              Your Active Vaults
            </Text>

            {vaultsQuery.isLoading ? (
              <SkeletonListRows count={2} />
            ) : vaults.length === 0 ? (
              <View
                style={{
                  backgroundColor: palette.surface,
                  borderRadius: 18,
                  padding: 18,
                  gap: 6,
                  borderWidth: 1,
                  borderColor: palette.hairline,
                }}
              >
                <Text style={{ fontSize: 14, fontWeight: '700', color: palette.ink }}>
                  No SafeLock vaults yet
                </Text>
                <Text style={{ fontSize: 12, color: palette.muted, lineHeight: 18 }}>
                  Lock SOL in your personal vault for 1 minute (Demo), 7, 30, 90, or 180 days. Your unlock date is enforced on-chain and your full balance returns when you withdraw.
                </Text>
              </View>
            ) : (
              vaults.map((vault) => {
                const lockedSol = Number(vault.depositedLamports) / 1e9
                const liveNgn = lockedSol * solPriceNgn
                const progressPct =
                  vault.targetNgn > 0 ? Math.min(100, (liveNgn / vault.targetNgn) * 100) : 100
                const remaining = vault.unlockAt - nowSec
                const isUnlocked = remaining <= 0
                const isWithdrawing = busyPda === vault.pda

                return (
                  <View
                    key={vault.pda}
                    style={{
                      backgroundColor: palette.surface,
                      borderRadius: 20,
                      padding: 18,
                      gap: 13,
                      borderWidth: 1,
                      borderColor: isUnlocked ? palette.positive : palette.hairline,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 15, fontWeight: '800', color: palette.ink }}>
                          {vault.label}
                        </Text>
                        <Text style={{ fontFamily: 'monospace', fontSize: 10, color: palette.muted, marginTop: 2 }}>
                          Vault {ellipsify(vault.pda, 6)}
                        </Text>
                      </View>
                      <View
                        style={{
                          backgroundColor: isUnlocked ? palette.accentSoft : palette.subtle,
                          paddingHorizontal: 10,
                          paddingVertical: 5,
                          borderRadius: 999,
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <Ionicons
                          name={isUnlocked ? 'lock-open-outline' : 'time-outline'}
                          size={12}
                          color={isUnlocked ? palette.positive : palette.caution}
                        />
                        <Text
                          style={[
                            TABULAR_NUMS,
                            {
                              fontSize: 11,
                              fontWeight: '700',
                              color: isUnlocked ? palette.positive : palette.ink,
                            },
                          ]}
                        >
                          {isUnlocked ? 'Ready to Withdraw' : formatCountdown(remaining)}
                        </Text>
                      </View>
                    </View>

                    <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
                      <NairaAmount
                        amount={liveNgn}
                        size="lg"
                        color={palette.ink}
                        masked={hideBalances}
                      />
                      <Text style={[TABULAR_NUMS, { fontSize: 12, fontWeight: '600', color: palette.muted }]}>
                        {hideBalances ? '•••• SOL' : `${lockedSol.toFixed(4)} SOL`}
                      </Text>
                    </View>

                    {vault.targetNgn > 0 ? (
                      <View style={{ gap: 5 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                          <Text style={{ fontSize: 11, color: palette.muted }}>
                            Target {hideBalances ? '₦ •••••' : formatNgn(vault.targetNgn)}
                          </Text>
                          <Text style={[TABULAR_NUMS, { fontSize: 11, fontWeight: '700', color: palette.accent }]}>
                            {progressPct.toFixed(0)}%
                          </Text>
                        </View>
                        <View style={{ height: 5, borderRadius: 3, backgroundColor: palette.subtle, overflow: 'hidden' }}>
                          <View style={{ width: `${progressPct}%`, height: '100%', backgroundColor: palette.accent }} />
                        </View>
                      </View>
                    ) : null}

                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      <Pressable
                        onPress={() => {
                          void Haptics.selectionAsync()
                          setTopUpNgnStr('10000')
                          setTopUpVault(vault)
                        }}
                        style={{
                          flex: 1,
                          backgroundColor: palette.subtle,
                          borderRadius: 12,
                          paddingVertical: 11,
                          alignItems: 'center',
                        }}
                      >
                        <Text style={{ fontSize: 12, fontWeight: '700', color: palette.ink }}>
                          Top Up
                        </Text>
                      </Pressable>

                      <Pressable
                        disabled={isWithdrawing}
                        onPress={() => void handleWithdrawVault(vault)}
                        style={{
                          flex: 1.4,
                          backgroundColor: isUnlocked ? palette.accent : palette.subtle,
                          borderRadius: 12,
                          paddingVertical: 11,
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                          opacity: isUnlocked ? 1 : 0.72,
                        }}
                      >
                        {isWithdrawing ? (
                          <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                          <Ionicons
                            name={isUnlocked ? 'lock-open-outline' : 'lock-closed-outline'}
                            size={14}
                            color={isUnlocked ? '#FFFFFF' : palette.muted}
                          />
                        )}
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: '700',
                            color: isUnlocked ? '#FFFFFF' : palette.muted,
                          }}
                        >
                          {isWithdrawing
                            ? 'Withdrawing...'
                            : isUnlocked
                              ? 'Withdraw Full SOL'
                              : 'Locked Until Timer Ends'}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                )
              })
            )}
          </View>
        ) : null}

        <CoinGeckoAttribution observedAt={ratesQuery.data?.observedAt} />
      </ScrollView>

      {/* New SafeLock Bottom Sheet Modal */}
      <Modal
        visible={createOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setCreateOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' }}
        >
          <Pressable style={{ flex: 1 }} onPress={() => setCreateOpen(false)} />
          <View
            style={{
              maxHeight: '86%',
              backgroundColor: palette.surface,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingTop: 12,
              paddingBottom: Math.max(20, insets.bottom + 8),
            }}
          >
            <View
              style={{
                alignSelf: 'center',
                width: 36,
                height: 4,
                borderRadius: 2,
                backgroundColor: palette.hairline,
                marginBottom: 12,
              }}
            />
            <ScrollView
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8, gap: 14 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 17, fontWeight: '800', color: palette.ink }}>
                  Create SafeLock Vault
                </Text>
                <Pressable onPress={() => setCreateOpen(false)} hitSlop={10}>
                  <Ionicons name="close" size={22} color={palette.muted} />
                </Pressable>
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted }}>Vault Label</Text>
                <TextInput
                  value={labelInput}
                  onChangeText={setLabelInput}
                  maxLength={32}
                  placeholder="e.g. House Rent, Tuition, New Laptop"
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

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted }}>
                    Initial Lock (₦)
                  </Text>
                  <TextInput
                    value={depositNgnStr}
                    onChangeText={setDepositNgnStr}
                    keyboardType="numeric"
                    placeholder="25000"
                    placeholderTextColor={palette.muted}
                    style={[
                      TABULAR_NUMS,
                      {
                        backgroundColor: palette.subtle,
                        borderRadius: 12,
                        paddingHorizontal: 13,
                        paddingVertical: 10,
                        fontSize: 15,
                        fontWeight: '700',
                        color: palette.ink,
                      },
                    ]}
                  />
                </View>
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted }}>
                    Goal Target (₦)
                  </Text>
                  <TextInput
                    value={targetNgnStr}
                    onChangeText={setTargetNgnStr}
                    keyboardType="numeric"
                    placeholder="250000"
                    placeholderTextColor={palette.muted}
                    style={[
                      TABULAR_NUMS,
                      {
                        backgroundColor: palette.subtle,
                        borderRadius: 12,
                        paddingHorizontal: 13,
                        paddingVertical: 10,
                        fontSize: 15,
                        fontWeight: '700',
                        color: palette.ink,
                      },
                    ]}
                  />
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 7 }}>
                {SAFELOCK_PRESETS.map((amt) => (
                  <Pressable
                    key={amt}
                    onPress={() => {
                      void Haptics.selectionAsync()
                      setDepositNgnStr(String(amt))
                    }}
                    style={({ pressed }) => [
                      {
                        flex: 1,
                        backgroundColor: palette.subtle,
                        borderRadius: 999,
                        paddingVertical: 6,
                        alignItems: 'center',
                      },
                      pressed && PRESS_FEEDBACK,
                    ]}
                  >
                    <Text style={[TABULAR_NUMS, { fontSize: 11, fontWeight: '600', color: palette.ink }]}>
                      ₦{amt / 1000}k
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={[TABULAR_NUMS, { fontSize: 12, fontWeight: '600', color: palette.accent }]}>
                {initialSol > 0
                  ? `Locks ≈ ${initialSol.toFixed(4)} SOL (CoinGecko 1 SOL = ${formatNgn(solPriceNgn)})`
                  : 'Loading live CoinGecko SOL/NGN rate...'}
              </Text>

              <View style={{ gap: 7 }}>
                <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted }}>Lock Duration</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7 }}>
                  {LOCK_DURATIONS.map((opt) => {
                    const active = durationSec === opt.seconds
                    return (
                      <Pressable
                        key={opt.seconds}
                        onPress={() => {
                          void Haptics.selectionAsync()
                          setDurationSec(opt.seconds)
                        }}
                        style={{
                          backgroundColor: active ? palette.ink : palette.subtle,
                          paddingHorizontal: 13,
                          paddingVertical: 8,
                          borderRadius: 999,
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: '700',
                            color: active ? palette.surface : palette.ink,
                          }}
                        >
                          {opt.label}
                        </Text>
                        {opt.badge ? (
                          <Text
                            style={{
                              fontSize: 9,
                              fontWeight: '700',
                              color: active ? palette.accentSoft : palette.accent,
                            }}
                          >
                            {opt.badge}
                          </Text>
                        ) : null}
                      </Pressable>
                    )
                  })}
                </ScrollView>
              </View>

              <Text style={{ fontSize: 11, color: palette.muted, lineHeight: 16 }}>
                Non-custodial &amp; irreversible until unlock: SOL stays locked in your personal vault on Solana Devnet. Neither you nor Owoda can withdraw before the timer ends.
              </Text>

              <Pressable
                disabled={submitting || depositNgn <= 0}
                onPress={() => void handleCreateVault()}
                style={({ pressed }) => [
                  {
                    backgroundColor: palette.accent,
                    borderRadius: 14,
                    paddingVertical: 14,
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'row',
                    gap: 8,
                  },
                  pressed && PRESS_FEEDBACK,
                ]}
              >
                {submitting ? <ActivityIndicator color="#FFFFFF" /> : null}
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>
                  {submitting ? 'Confirming on Solana...' : `Lock ${formatNgn(depositNgn)} in SafeLock`}
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Top Up SafeLock Modal */}
      <Modal
        visible={Boolean(topUpVault)}
        animationType="slide"
        transparent
        onRequestClose={() => setTopUpVault(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' }}
        >
          <Pressable style={{ flex: 1 }} onPress={() => setTopUpVault(null)} />
          <View
            style={{
              backgroundColor: palette.surface,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingHorizontal: 20,
              paddingTop: 12,
              paddingBottom: Math.max(20, insets.bottom + 10),
              gap: 14,
            }}
          >
            <View
              style={{
                alignSelf: 'center',
                width: 36,
                height: 4,
                borderRadius: 2,
                backgroundColor: palette.hairline,
              }}
            />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: palette.ink }}>
                Top Up &ldquo;{topUpVault?.label}&rdquo;
              </Text>
              <Pressable onPress={() => setTopUpVault(null)} hitSlop={10}>
                <Ionicons name="close" size={22} color={palette.muted} />
              </Pressable>
            </View>

            <TextInput
              value={topUpNgnStr}
              onChangeText={setTopUpNgnStr}
              keyboardType="numeric"
              placeholder="10000"
              placeholderTextColor={palette.muted}
              style={[
                TABULAR_NUMS,
                {
                  backgroundColor: palette.subtle,
                  borderRadius: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  fontSize: 20,
                  fontWeight: '700',
                  color: palette.ink,
                },
              ]}
            />

            <Text style={[TABULAR_NUMS, { fontSize: 12, fontWeight: '600', color: palette.accent }]}>
              {solPriceNgn > 0
                ? `≈ ${((Number(topUpNgnStr.replace(/,/g, '')) || 0) / solPriceNgn).toFixed(4)} SOL`
                : 'Loading rate...'}
            </Text>

            <Pressable
              disabled={submitting}
              onPress={() => void handleTopUpVault()}
              style={{
                backgroundColor: palette.accent,
                borderRadius: 14,
                paddingVertical: 14,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                gap: 8,
              }}
            >
              {submitting ? <ActivityIndicator color="#FFFFFF" /> : null}
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>
                {submitting ? 'Depositing...' : 'Add SOL to Vault'}
              </Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
      <ActionSuccessModal payload={successModal} onClose={() => setSuccessModal(null)} />
    </>
  )
}

function TargetSaveSubView() {
  const { account, getTransactionSigner } = useMobileWallet()
  const { client, cluster } = useAppCluster()
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const insets = useSafeAreaInsets()
  const { toast } = useToast()

  const hideBalances = useHideBalances()
  const address = account?.address?.toString()
  const clusterMode = clusterIdToMode(cluster.id)

  const ratesQuery = useCoreMarketRates()
  const potsQuery = useSavingsPots(address, clusterMode)
  const createPot = useCreateSavingsPot()
  const recordDeposit = useRecordSavingsDeposit()
  const deletePot = useDeleteSavingsPot(address)

  const [createOpen, setCreateOpen] = useState(false)
  const [goalName, setGoalName] = useState('Emergency Reserve')
  const [targetNgnStr, setTargetNgnStr] = useState('500000')
  const [selectedSymbol, setSelectedSymbol] = useState<'SOL' | 'USDC' | 'SKR'>(
    clusterMode === 'mainnet' ? 'USDC' : 'SOL',
  )
  const [reminderDay, setReminderDay] = useState<number | null>(1) // Monday default
  const [successModal, setSuccessModal] = useState<ActionSuccessPayload | null>(null)

  const [topUpPot, setTopUpPot] = useState<SavingsPotRecord | null>(null)
  const [topUpNgnStr, setTopUpNgnStr] = useState('15000')
  const [depositing, setDepositing] = useState(false)

  const availableTokens: ('SOL' | 'USDC' | 'SKR')[] =
    clusterMode === 'mainnet' ? ['USDC', 'SOL', 'SKR'] : ['SOL', 'USDC']
  const effectiveSymbol = availableTokens.includes(selectedSymbol) ? selectedSymbol : availableTokens[0]

  async function handleCreatePot() {
    if (!address) return
    const targetNgn = Number(targetNgnStr.replace(/,/g, '')) || 0
    if (!goalName.trim() || targetNgn <= 0) {
      toast.show({
        label: 'Check goal details',
        description: 'Enter a goal name and a Naira target greater than ₦0.',
        variant: 'warning',
        placement: 'bottom',
      })
      return
    }

    try {
      await createPot.mutateAsync({
        walletAddress: address,
        name: goalName.trim(),
        targetNgn,
        tokenSymbol: effectiveSymbol,
        cluster: clusterMode,
        reminderDay,
      })

      if (reminderDay !== null) {
        void scheduleWeeklySavingsReminder(goalName.trim(), reminderDay)
      }

      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      const createdName = goalName.trim()
      setCreateOpen(false)
      setSuccessModal({
        title: 'Target Save Goal Ready!',
        amountLabel: formatNgn(targetNgn),
        subtitle: `Started "${createdName}" in ${effectiveSymbol}${reminderDay !== null ? ' with weekly reminders' : ''}.`,
      })
    } catch (err) {
      toast.show({
        label: 'Could not create goal',
        description: err instanceof Error ? err.message : String(err),
        variant: 'danger',
        placement: 'bottom',
      })
    }
  }

  async function handleTopUpPot() {
    if (!account || !address || !topUpPot) return
    const ngn = Number(topUpNgnStr.replace(/,/g, '')) || 0
    const tokenRate = ratesQuery.data?.tokens.find((t) => t.symbol === topUpPot.tokenSymbol)
    const priceNgn = tokenRate?.priceNgn ?? topUpPot.livePriceNgn
    if (ngn <= 0 || priceNgn <= 0) {
      toast.show({
        label: 'Invalid top-up amount',
        description: 'Enter a Naira amount greater than ₦0.',
        variant: 'warning',
        placement: 'bottom',
      })
      return
    }

    const tokenQty = ngn / priceNgn
    const factor = Math.pow(10, topUpPot.decimals)
    const rawBig = BigInt(Math.max(1, Math.round(tokenQty * factor)))
    const formattedQty = (Number(rawBig) / factor)
      .toFixed(Math.min(topUpPot.decimals, 6))
      .replace(/\.?0+$/, '')

    setDepositing(true)
    try {
      const signature = await executeDirectTransfer({
        account,
        client,
        getTransactionSigner,
        recipientAddress: topUpPot.destinationAddress,
        tokenMint: topUpPot.tokenMint,
        tokenDecimals: topUpPot.decimals,
        rawAmount: rawBig,
        memo: `save:${topUpPot.name.slice(0, 24)}`,
      })

      await recordDeposit.mutateAsync({
        potId: topUpPot.id,
        walletAddress: address,
        signature,
        tokenAmount: formattedQty,
      })

      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      const savedPotName = topUpPot.name
      const savedSymbol = topUpPot.tokenSymbol
      setTopUpPot(null)
      setSuccessModal({
        title: 'Savings Verified!',
        amountLabel: formatNgn(ngn),
        subtitle: `Logged ${formattedQty} ${savedSymbol} toward "${savedPotName}" on Solana.`,
      })
    } catch (err) {
      toast.show({
        label: 'Top-up failed',
        description: formatError(err),
        variant: 'danger',
        placement: 'bottom',
      })
    } finally {
      setDepositing(false)
    }
  }

  function confirmDeletePot(pot: SavingsPotRecord) {
    Alert.alert(
      'Remove savings goal?',
      `Remove "${pot.name}" from your Target Save tracker? Your crypto stays untouched in your wallet.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => deletePot.mutate(pot.id),
        },
      ],
    )
  }

  const summary = potsQuery.data?.summary
  const pots = potsQuery.data?.pots ?? []
  const fxPositive = (summary?.totalFxGainLossNgn ?? 0) >= 0

  return (
    <>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 36, gap: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={potsQuery.isRefetching}
            onRefresh={() => {
              void ratesQuery.refetch()
              void potsQuery.refetch()
            }}
            tintColor={palette.accent}
          />
        }
      >
        {/* Target Save Summary Card */}
        <View
          style={[
            {
              backgroundColor: palette.surface,
              borderRadius: 22,
              padding: 20,
              gap: 14,
              borderWidth: 1,
              borderColor: palette.hairline,
            },
            cardElevation(isDark),
          ]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: palette.muted }}>
              Target Save ({clusterMode})
            </Text>
            <View
              style={{
                backgroundColor: palette.subtle,
                paddingHorizontal: 9,
                paddingVertical: 3,
                borderRadius: 999,
              }}
            >
              <Text style={{ fontSize: 10, fontWeight: '700', color: palette.ink }}>
                Flexible · Self-Custody
              </Text>
            </View>
          </View>

          {potsQuery.isLoading ? (
            <SkeletonBox width={190} height={36} radius={8} />
          ) : (
            <View style={{ gap: 6 }}>
              <NairaAmount
                amount={summary?.totalCurrentValueNgn ?? 0}
                size="xl"
                color={palette.ink}
                masked={hideBalances}
              />
              <Text style={[TABULAR_NUMS, { fontSize: 12, color: palette.muted }]}>
                Deposited {hideBalances ? '₦ •••••' : formatNgn(summary?.totalDepositedNgn ?? 0)} · FX{' '}
                <Text style={{ fontWeight: '700', color: fxPositive ? palette.positive : palette.danger }}>
                  {hideBalances
                    ? '••••'
                    : formatNgn(summary?.totalFxGainLossNgn ?? 0, { signed: true, compact: true })}
                </Text>
              </Text>
            </View>
          )}

          <Pressable
            onPress={() => {
              void Haptics.selectionAsync()
              setCreateOpen(true)
            }}
            style={{
              backgroundColor: palette.ink,
              borderRadius: 14,
              paddingVertical: 13,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
            }}
          >
            <Ionicons name="add" size={17} color={palette.surface} />
            <Text style={{ fontSize: 14, fontWeight: '700', color: palette.surface }}>
              New Target Save Goal
            </Text>
          </Pressable>
        </View>

        {/* Active Target Save Pots */}
        <View style={{ gap: 10 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>
            Your Savings Goals
          </Text>

          {potsQuery.isLoading ? (
            <SkeletonListRows count={2} />
          ) : pots.length === 0 ? (
            <View
              style={{
                backgroundColor: palette.surface,
                borderRadius: 18,
                padding: 18,
                gap: 6,
                borderWidth: 1,
                borderColor: palette.hairline,
              }}
            >
              <Text style={{ fontSize: 14, fontWeight: '700', color: palette.ink }}>
                No savings goals yet
              </Text>
              <Text style={{ fontSize: 12, color: palette.muted, lineHeight: 18 }}>
                Set a Naira goal (Rent, Japa Fund, Business Stock) and save in USDC, SOL, or SKR with live CoinGecko FX tracking and optional weekly reminders.
              </Text>
            </View>
          ) : (
            pots.map((pot) => {
              const deltaPos = pot.fxGainLossNgn >= 0
              return (
                <View
                  key={pot.id}
                  style={{
                    backgroundColor: palette.surface,
                    borderRadius: 20,
                    padding: 18,
                    gap: 12,
                    borderWidth: 1,
                    borderColor: palette.hairline,
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                      <TokenAvatar symbol={pot.tokenSymbol} logoUrl={pot.logoUrl} size={34} />
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 15, fontWeight: '800', color: palette.ink }} numberOfLines={1}>
                          {pot.name}
                        </Text>
                        <Text style={[TABULAR_NUMS, { fontSize: 11, color: palette.muted }]}>
                          {hideBalances
                            ? `•••• ${pot.tokenSymbol}`
                            : `${pot.totalTokenAmount.toFixed(pot.tokenSymbol === 'USDC' ? 2 : 4)} ${pot.tokenSymbol}`}
                          {pot.reminderDay !== null ? ` · Weekly ${WEEKDAYS[pot.reminderDay]}` : ''}
                        </Text>
                      </View>
                    </View>
                    <Pressable hitSlop={10} onPress={() => confirmDeletePot(pot)}>
                      <Ionicons name="trash-outline" size={17} color={palette.muted} />
                    </Pressable>
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
                    <NairaAmount
                      amount={pot.currentValueNgn}
                      size="lg"
                      color={palette.ink}
                      masked={hideBalances}
                    />
                    <Text
                      style={[
                        TABULAR_NUMS,
                        {
                          fontSize: 11,
                          fontWeight: '700',
                          color: deltaPos ? palette.positive : palette.danger,
                        },
                      ]}
                    >
                      {hideBalances
                        ? '••••'
                        : `${formatNgn(pot.fxGainLossNgn, { signed: true, compact: true })} (${formatPct(pot.fxGainLossPct)})`}
                    </Text>
                  </View>

                  <View style={{ gap: 5 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: 11, color: palette.muted }}>
                        Goal {hideBalances ? '₦ •••••' : formatNgn(pot.targetNgn)}
                      </Text>
                      <Text style={[TABULAR_NUMS, { fontSize: 11, fontWeight: '700', color: palette.accent }]}>
                        {pot.progressPct.toFixed(0)}%
                      </Text>
                    </View>
                    <View style={{ height: 5, borderRadius: 3, backgroundColor: palette.subtle, overflow: 'hidden' }}>
                      <View style={{ width: `${pot.progressPct}%`, height: '100%', backgroundColor: palette.accent }} />
                    </View>
                  </View>

                  <Pressable
                    onPress={() => {
                      void Haptics.selectionAsync()
                      setTopUpNgnStr('15000')
                      setTopUpPot(pot)
                    }}
                    style={{
                      backgroundColor: palette.accentSoft,
                      borderRadius: 12,
                      paddingVertical: 11,
                      alignItems: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 13, fontWeight: '700', color: palette.accent }}>
                      Top Up Goal in {pot.tokenSymbol}
                    </Text>
                  </Pressable>
                </View>
              )
            })
          )}
        </View>

        <CoinGeckoAttribution observedAt={potsQuery.data?.observedAt} />
      </ScrollView>

      {/* New Target Save Goal Modal */}
      <Modal
        visible={createOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setCreateOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' }}
        >
          <Pressable style={{ flex: 1 }} onPress={() => setCreateOpen(false)} />
          <View
            style={{
              maxHeight: '86%',
              backgroundColor: palette.surface,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingTop: 12,
              paddingBottom: Math.max(20, insets.bottom + 8),
            }}
          >
            <View
              style={{
                alignSelf: 'center',
                width: 36,
                height: 4,
                borderRadius: 2,
                backgroundColor: palette.hairline,
                marginBottom: 12,
              }}
            />
            <ScrollView
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8, gap: 14 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 17, fontWeight: '800', color: palette.ink }}>
                  New Target Save Goal
                </Text>
                <Pressable onPress={() => setCreateOpen(false)} hitSlop={10}>
                  <Ionicons name="close" size={22} color={palette.muted} />
                </Pressable>
              </View>

              <View style={{ gap: 6 }}>
                <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted }}>Goal Name</Text>
                <TextInput
                  value={goalName}
                  onChangeText={setGoalName}
                  maxLength={40}
                  placeholder="e.g. Emergency Fund, Rent, Business Stock"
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
                <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted }}>Target Amount (₦)</Text>
                <TextInput
                  value={targetNgnStr}
                  onChangeText={setTargetNgnStr}
                  keyboardType="numeric"
                  placeholder="500000"
                  placeholderTextColor={palette.muted}
                  style={[
                    TABULAR_NUMS,
                    {
                      backgroundColor: palette.subtle,
                      borderRadius: 12,
                      paddingHorizontal: 13,
                      paddingVertical: 10,
                      fontSize: 18,
                      fontWeight: '700',
                      color: palette.ink,
                    },
                  ]}
                />
                <View style={{ flexDirection: 'row', gap: 7, marginTop: 2 }}>
                  {TARGET_GOAL_PRESETS.map((amt) => (
                    <Pressable
                      key={amt}
                      onPress={() => {
                        void Haptics.selectionAsync()
                        setTargetNgnStr(String(amt))
                      }}
                      style={({ pressed }) => [
                        {
                          flex: 1,
                          backgroundColor: palette.subtle,
                          borderRadius: 999,
                          paddingVertical: 6,
                          alignItems: 'center',
                        },
                        pressed && PRESS_FEEDBACK,
                      ]}
                    >
                      <Text style={[TABULAR_NUMS, { fontSize: 11, fontWeight: '600', color: palette.ink }]}>
                        {amt >= 1_000_000 ? '₦1M' : `₦${amt / 1000}k`}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={{ gap: 7 }}>
                <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted }}>Save In Asset</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {availableTokens.map((sym) => {
                    const active = effectiveSymbol === sym
                    return (
                      <Pressable
                        key={sym}
                        onPress={() => {
                          void Haptics.selectionAsync()
                          setSelectedSymbol(sym)
                        }}
                        style={{
                          flex: 1,
                          paddingVertical: 9,
                          borderRadius: 12,
                          alignItems: 'center',
                          backgroundColor: active ? palette.ink : palette.subtle,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: '700',
                            color: active ? palette.surface : palette.ink,
                          }}
                        >
                          {sym}
                        </Text>
                      </Pressable>
                    )
                  })}
                </View>
              </View>

              <View style={{ gap: 7 }}>
                <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted }}>
                  Weekly Top-Up Reminder (Optional)
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                  <Pressable
                    onPress={() => setReminderDay(null)}
                    style={{
                      backgroundColor: reminderDay === null ? palette.ink : palette.subtle,
                      paddingHorizontal: 11,
                      paddingVertical: 6,
                      borderRadius: 999,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: '700',
                        color: reminderDay === null ? palette.surface : palette.muted,
                      }}
                    >
                      Off
                    </Text>
                  </Pressable>
                  {WEEKDAYS.map((day, idx) => {
                    const active = reminderDay === idx
                    return (
                      <Pressable
                        key={day}
                        onPress={() => setReminderDay(idx)}
                        style={{
                          backgroundColor: active ? palette.accent : palette.subtle,
                          paddingHorizontal: 11,
                          paddingVertical: 6,
                          borderRadius: 999,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: '700',
                            color: active ? '#FFFFFF' : palette.ink,
                          }}
                        >
                          {day}
                        </Text>
                      </Pressable>
                    )
                  })}
                </ScrollView>
              </View>

              <Pressable
                disabled={createPot.isPending}
                onPress={() => void handleCreatePot()}
                style={({ pressed }) => [
                  {
                    backgroundColor: palette.accent,
                    borderRadius: 14,
                    paddingVertical: 14,
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'row',
                    gap: 8,
                  },
                  pressed && PRESS_FEEDBACK,
                ]}
              >
                {createPot.isPending ? <ActivityIndicator color="#FFFFFF" /> : null}
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>
                  {createPot.isPending ? 'Creating Goal...' : 'Create Target Save Goal'}
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Top Up Target Save Modal */}
      <Modal
        visible={Boolean(topUpPot)}
        animationType="slide"
        transparent
        onRequestClose={() => setTopUpPot(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' }}
        >
          <Pressable style={{ flex: 1 }} onPress={() => setTopUpPot(null)} />
          <View
            style={{
              backgroundColor: palette.surface,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingHorizontal: 20,
              paddingTop: 12,
              paddingBottom: Math.max(20, insets.bottom + 10),
              gap: 14,
            }}
          >
            <View
              style={{
                alignSelf: 'center',
                width: 36,
                height: 4,
                borderRadius: 2,
                backgroundColor: palette.hairline,
              }}
            />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: palette.ink }}>
                Top Up &ldquo;{topUpPot?.name}&rdquo;
              </Text>
              <Pressable onPress={() => setTopUpPot(null)} hitSlop={10}>
                <Ionicons name="close" size={22} color={palette.muted} />
              </Pressable>
            </View>

            <TextInput
              value={topUpNgnStr}
              onChangeText={setTopUpNgnStr}
              keyboardType="numeric"
              placeholder="15000"
              placeholderTextColor={palette.muted}
              style={[
                TABULAR_NUMS,
                {
                  backgroundColor: palette.subtle,
                  borderRadius: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  fontSize: 20,
                  fontWeight: '700',
                  color: palette.ink,
                },
              ]}
            />

            <Text style={{ fontSize: 11, color: palette.muted, lineHeight: 16 }}>
              Deposits settle directly to your own wallet and record today&apos;s Naira value so you can track FX gains over time.
            </Text>

            <Pressable
              disabled={depositing}
              onPress={() => void handleTopUpPot()}
              style={{
                backgroundColor: palette.accent,
                borderRadius: 14,
                paddingVertical: 14,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                gap: 8,
              }}
            >
              {depositing ? <ActivityIndicator color="#FFFFFF" /> : null}
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>
                {depositing
                  ? 'Confirming on Solana...'
                  : `Save ${formatNgn(Number(topUpNgnStr.replace(/,/g, '')) || 0)} in ${topUpPot?.tokenSymbol ?? ''}`}
              </Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
      <ActionSuccessModal payload={successModal} onClose={() => setSuccessModal(null)} />
    </>
  )
}
