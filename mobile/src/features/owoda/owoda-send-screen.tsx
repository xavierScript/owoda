import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Haptics from 'expo-haptics'
import { useLocalSearchParams } from 'expo-router'
import { useToast } from 'heroui-native/toast'
import { useState } from 'react'
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Share,
  Text,
  TextInput,
  View,
} from 'react-native'
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { formatError } from '@/features/wallet/util/format-error'
import { owodaApi } from './data-access/owoda-api'
import {
  updateBeneficiaryNickname,
  upsertBeneficiary,
  useBeneficiaries,
} from './data-access/owoda-store'
import {
  clusterIdToMode,
  useCoreMarketRates,
  useRecordDirectTransfer,
} from './data-access/use-owoda-queries'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { NairaAmount } from './ui/naira-amount'
import { OWODA_COLORS, PRESS_FEEDBACK, TABULAR_NUMS } from './ui/owoda-tokens'
import { ReturnBackHeader } from './ui/return-back-header'
import { executeDirectTransfer } from './util/execute-direct-transfer'
import { formatNgn } from './util/format-ngn'
import { triggerLocalNotification } from './util/register-push-notifications'

const QUICK_SEND_NGN = [2000, 5000, 10000, 25000]

export function OwodaSendScreen() {
  const { from } = useLocalSearchParams<{ from?: string }>()
  const { account, connect, getTransactionSigner } = useMobileWallet()
  const { client, cluster } = useAppCluster()
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const { toast } = useToast()

  const clusterMode = clusterIdToMode(cluster.id)
  const ratesQuery = useCoreMarketRates()
  const recordTransfer = useRecordDirectTransfer()
  const beneficiaries = useBeneficiaries()

  const [recipientInput, setRecipientInput] = useState('')
  const [nicknameDraft, setNicknameDraft] = useState('')
  const [nicknameSaved, setNicknameSaved] = useState(false)
  const [resolvedRecipient, setResolvedRecipient] = useState<{
    address: string
    skrDomain: string | null
  } | null>(null)
  const [resolving, setResolving] = useState(false)
  const [amountNgnStr, setAmountNgnStr] = useState('5000')
  const [selectedSymbol, setSelectedSymbol] = useState<'SOL' | 'USDC' | 'SKR'>('SOL')
  const [memo, setMemo] = useState('')
  const [sending, setSending] = useState(false)
  const [stage, setStage] = useState<string | null>(null)
  const [receipt, setReceipt] = useState<{
    signature: string
    recipientAddress: string
    recipientSkr: string | null
    amountNgn: number
    tokenAmount: string
    tokenSymbol: string
    cluster: string
  } | null>(null)

  const availableTokens: ('SOL' | 'USDC' | 'SKR')[] =
    clusterMode === 'mainnet' ? ['USDC', 'SOL', 'SKR'] : ['SOL', 'USDC']
  const effectiveSymbol = availableTokens.includes(selectedSymbol) ? selectedSymbol : availableTokens[0]
  const tokenRate = ratesQuery.data?.tokens.find((t) => t.symbol === effectiveSymbol)
  const parsedNgn = Number(amountNgnStr.replace(/,/g, '')) || 0
  const tokenQty = tokenRate && tokenRate.priceNgn > 0 ? parsedNgn / tokenRate.priceNgn : 0

  async function resolveInputTarget(raw: string): Promise<{ address: string; skrDomain: string | null } | null> {
    const trimmed = raw.trim()
    if (!trimmed) return null

    if (trimmed.toLowerCase().endsWith('.skr')) {
      setResolving(true)
      try {
        // Security: always forward-resolve live, never cached!
        const res = await owodaApi.resolveSkrDomain(trimmed)
        const target = { address: res.address, skrDomain: res.domain }
        setResolvedRecipient(target)
        return target
      } catch (err) {
        toast.show({
          label: 'Could not resolve .skr name',
          description: err instanceof Error ? err.message : String(err),
          variant: 'danger',
          placement: 'bottom',
        })
        return null
      } finally {
        setResolving(false)
      }
    }

    if (trimmed.length >= 32 && trimmed.length <= 44 && !trimmed.includes(' ')) {
      const target = { address: trimmed, skrDomain: null }
      setResolvedRecipient(target)
      return target
    }

    toast.show({
      label: 'Invalid recipient',
      description: 'Enter a valid Solana wallet address or .skr Seeker domain.',
      variant: 'warning',
      placement: 'bottom',
    })
    return null
  }

  async function handleSend() {
    if (!account || !tokenRate) return
    if (parsedNgn <= 0 || tokenQty <= 0) {
      toast.show({
        label: 'Enter a valid Naira amount',
        description: 'Amount must be greater than ₦0.',
        variant: 'warning',
        placement: 'bottom',
      })
      return
    }

    // Re-resolve .skr right before signing per Solana Mobile security best practice
    const target = await resolveInputTarget(recipientInput)
    if (!target) return

    const activeMint =
      clusterMode === 'devnet'
        ? tokenRate.devnetMint ?? (tokenRate.isNative ? tokenRate.mainnetMint : null)
        : tokenRate.mainnetMint

    if (!activeMint) {
      toast.show({
        label: 'Token unavailable on Devnet',
        description: `${tokenRate.symbol} is unavailable on Devnet. Choose SOL or USDC for Devnet transfers.`,
        variant: 'warning',
        placement: 'bottom',
      })
      return
    }

    const factor = Math.pow(10, tokenRate.decimals)
    const rawBig = BigInt(Math.max(1, Math.round(tokenQty * factor)))
    const formattedQty = (Number(rawBig) / factor).toFixed(Math.min(tokenRate.decimals, 6)).replace(/\.?0+$/, '')

    setSending(true)
    setStage('Opening your wallet for approval...')
    try {
      const signature = await executeDirectTransfer({
        account,
        client,
        getTransactionSigner,
        recipientAddress: target.address,
        tokenMint: activeMint,
        tokenDecimals: tokenRate.decimals,
        rawAmount: rawBig,
        memo: memo.trim() || undefined,
      })

      setStage('Recording verified Naira receipt...')
      await recordTransfer
        .mutateAsync({
          signature,
          senderAddress: account.address.toString(),
          recipientAddress: target.address,
          recipientSkr: target.skrDomain,
          tokenMint: activeMint,
          tokenSymbol: tokenRate.symbol,
          tokenAmount: formattedQty,
          tokenAmountRaw: rawBig.toString(),
          cluster: clusterMode,
          memo: memo.trim() || null,
        })
        .catch(() => undefined)

      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      void triggerLocalNotification(
        `Sent ${formatNgn(parsedNgn)}`,
        `${formattedQty} ${tokenRate.symbol} confirmed on Solana (${clusterMode}).`,
      )

      upsertBeneficiary({
        address: target.address,
        skrDomain: target.skrDomain,
        tokenSymbol: tokenRate.symbol,
        amountNgn: parsedNgn,
      })
      setNicknameDraft('')
      setNicknameSaved(false)

      setReceipt({
        signature,
        recipientAddress: target.address,
        recipientSkr: target.skrDomain,
        amountNgn: parsedNgn,
        tokenAmount: formattedQty,
        tokenSymbol: tokenRate.symbol,
        cluster: clusterMode,
      })
    } catch (err) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
      toast.show({
        label: 'Transfer failed',
        description: formatError(err),
        variant: 'danger',
        placement: 'bottom',
      })
    } finally {
      setSending(false)
      setStage(null)
    }
  }

  if (receipt) {
    const peerLabel = receipt.recipientSkr
      ? `${receipt.recipientSkr} (${ellipsify(receipt.recipientAddress, 4)})`
      : ellipsify(receipt.recipientAddress, 6)

    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: palette.canvas }}
        contentContainerStyle={{ padding: 18, gap: 18 }}
      >
        <ReturnBackHeader from={from} title="Send in ₦" />
        <Animated.View
          entering={FadeInDown.duration(260)}
          style={{
            backgroundColor: palette.surface,
            borderRadius: 22,
            padding: 22,
            gap: 16,
            borderWidth: 1.5,
            borderColor: palette.positive,
          }}
        >
          <View style={{ alignItems: 'center', gap: 8 }}>
            <Animated.View
              entering={ZoomIn.springify().damping(14)}
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: palette.accentSoft,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="checkmark" size={26} color={palette.positive} />
            </Animated.View>
            <Text style={{ fontSize: 16, fontWeight: '800', color: palette.ink }}>
              Transfer Confirmed
            </Text>
            <NairaAmount amount={receipt.amountNgn} size="xl" color={palette.ink} align="center" />
            <Text style={[TABULAR_NUMS, { fontSize: 14, fontWeight: '700', color: palette.accent }]}>
              {receipt.tokenAmount} {receipt.tokenSymbol}
            </Text>
          </View>

          <View
            style={{
              borderTopWidth: 1,
              borderStyle: 'dashed',
              borderColor: palette.hairline,
              paddingTop: 14,
              gap: 10,
            }}
          >
            <Row label="Recipient" value={peerLabel} palette={palette} />
            <Row label="Network" value={`Solana ${receipt.cluster}`} palette={palette} />
            <Row label="Signature" value={ellipsify(receipt.signature, 8)} palette={palette} />
          </View>

          {/* Save Beneficiary Nickname */}
          <View
            style={{
              backgroundColor: palette.subtle,
              borderRadius: 14,
              padding: 12,
              gap: 8,
            }}
          >
            <Text style={{ fontSize: 11, fontWeight: '700', color: palette.muted }}>
              {nicknameSaved ? 'Beneficiary nickname saved' : 'Save a nickname for 1-tap Send Again'}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                value={nicknameDraft}
                onChangeText={(t) => {
                  setNicknameDraft(t)
                  setNicknameSaved(false)
                }}
                placeholder="e.g. Tunde (Landlord), Mum, Seyi"
                placeholderTextColor={palette.muted}
                style={{
                  flex: 1,
                  backgroundColor: palette.surface,
                  borderRadius: 10,
                  paddingHorizontal: 11,
                  paddingVertical: 8,
                  fontSize: 13,
                  color: palette.ink,
                }}
              />
              <Pressable
                disabled={!nicknameDraft.trim()}
                onPress={() => {
                  updateBeneficiaryNickname(receipt.recipientAddress, nicknameDraft)
                  setNicknameSaved(true)
                  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
                  toast.show({
                    label: 'Contact saved',
                    description: `"${nicknameDraft.trim()}" added to your Recent Beneficiaries.`,
                    variant: 'success',
                    placement: 'bottom',
                  })
                }}
                style={{
                  backgroundColor: nicknameDraft.trim() ? palette.ink : palette.hairline,
                  borderRadius: 10,
                  paddingHorizontal: 14,
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: palette.surface }}>
                  {nicknameSaved ? 'Saved' : 'Save'}
                </Text>
              </Pressable>
            </View>
          </View>

          <Pressable
            onPress={() =>
              void Share.share({
                message: `Owoda Verified Transfer Receipt\nTo: ${peerLabel}\nAmount: ${formatNgn(receipt.amountNgn)} (${receipt.tokenAmount} ${receipt.tokenSymbol})\nCluster: Solana ${receipt.cluster}\nSignature: ${receipt.signature}`,
              })
            }
            style={{
              backgroundColor: palette.accent,
              borderRadius: 14,
              paddingVertical: 14,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <Ionicons name="share-outline" size={17} color="#FFFFFF" />
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>Share Receipt</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setReceipt(null)
              setRecipientInput('')
              setResolvedRecipient(null)
              setMemo('')
            }}
            style={{
              backgroundColor: palette.subtle,
              borderRadius: 14,
              paddingVertical: 12,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: '600', color: palette.ink }}>
              Send Another Transfer
            </Text>
          </Pressable>
        </Animated.View>

        <CoinGeckoAttribution observedAt={ratesQuery.data?.observedAt} />
      </ScrollView>
    )
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.canvas }}
      contentContainerStyle={{ padding: 18, gap: 18, paddingBottom: 36 }}
      keyboardShouldPersistTaps="handled"
    >
      <ReturnBackHeader from={from} title="Send in ₦" />
      {!account ? (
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
          <Text style={{ fontSize: 16, fontWeight: '700', color: palette.ink }}>
            Connect wallet to send in ₦
          </Text>
          <WalletUiConnectButton connect={connect}>Connect Solana Wallet</WalletUiConnectButton>
        </View>
      ) : (
        <>
          {/* Recent Beneficiaries Strip */}
          {beneficiaries.length > 0 ? (
            <View style={{ gap: 8 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: palette.muted, textTransform: 'uppercase' }}>
                Recent Beneficiaries
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
                {beneficiaries.slice(0, 10).map((b) => {
                  const initials = b.nickname
                    .split(/\s+/)
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()
                  return (
                    <Pressable
                      key={b.address}
                      onPress={() => {
                        // Always prefill .skr domain when available so it live-resolves before signing
                        setRecipientInput(b.skrDomain ?? b.address)
                        setResolvedRecipient(b.skrDomain ? null : { address: b.address, skrDomain: null })
                        if (
                          (b.lastTokenSymbol === 'SOL' ||
                            b.lastTokenSymbol === 'USDC' ||
                            b.lastTokenSymbol === 'SKR') &&
                          availableTokens.includes(b.lastTokenSymbol)
                        ) {
                          setSelectedSymbol(b.lastTokenSymbol)
                        }
                      }}
                      style={{
                        width: 82,
                        alignItems: 'center',
                        backgroundColor: palette.surface,
                        borderRadius: 16,
                        paddingVertical: 10,
                        paddingHorizontal: 8,
                        gap: 6,
                        borderWidth: 1,
                        borderColor: palette.hairline,
                      }}
                    >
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
                        <Text style={{ fontSize: 13, fontWeight: '800', color: palette.accent }}>
                          {initials || 'OW'}
                        </Text>
                      </View>
                      <Text
                        style={{ fontSize: 11, fontWeight: '700', color: palette.ink, textAlign: 'center' }}
                        numberOfLines={1}
                      >
                        {b.nickname}
                      </Text>
                      <Text style={{ fontSize: 10, color: palette.muted }} numberOfLines={1}>
                        {b.lastTokenSymbol}
                      </Text>
                    </Pressable>
                  )
                })}
              </ScrollView>
            </View>
          ) : null}

          {/* Recipient Card */}
          <View
            style={{
              backgroundColor: palette.surface,
              borderRadius: 20,
              padding: 18,
              gap: 10,
              borderWidth: 1,
              borderColor: palette.hairline,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: palette.muted, textTransform: 'uppercase' }}>
              Recipient (.skr name or Solana address)
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                value={recipientInput}
                onChangeText={(t) => {
                  setRecipientInput(t)
                  setResolvedRecipient(null)
                }}
                placeholder="tola.skr or wallet address"
                placeholderTextColor={palette.muted}
                autoCapitalize="none"
                autoCorrect={false}
                style={{
                  flex: 1,
                  backgroundColor: palette.subtle,
                  borderRadius: 12,
                  paddingHorizontal: 13,
                  paddingVertical: 11,
                  fontSize: 13,
                  color: palette.ink,
                }}
              />
              {recipientInput.trim().toLowerCase().endsWith('.skr') ? (
                <Pressable
                  disabled={resolving}
                  onPress={() => void resolveInputTarget(recipientInput)}
                  style={{
                    backgroundColor: palette.ink,
                    borderRadius: 12,
                    paddingHorizontal: 14,
                    justifyContent: 'center',
                  }}
                >
                  {resolving ? (
                    <ActivityIndicator size="small" color={palette.surface} />
                  ) : (
                    <Text style={{ fontSize: 12, fontWeight: '700', color: palette.surface }}>
                      Resolve
                    </Text>
                  )}
                </Pressable>
              ) : null}
            </View>

            {resolvedRecipient?.skrDomain ? (
              <View
                style={{
                  backgroundColor: palette.accentSoft,
                  borderRadius: 12,
                  paddingHorizontal: 12,
                  paddingVertical: 9,
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: '700', color: palette.accent }}>
                  Verified .skr address: {resolvedRecipient.skrDomain}
                </Text>
                <Text style={{ fontFamily: 'monospace', fontSize: 11, color: palette.ink, marginTop: 2 }}>
                  {resolvedRecipient.address}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Amount in Naira + Token Selection */}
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
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: palette.muted, textTransform: 'uppercase' }}>
                Amount (NGN)
              </Text>
              <View style={{ flexDirection: 'row', backgroundColor: palette.subtle, borderRadius: 999, padding: 3 }}>
                {availableTokens.map((sym) => (
                  <Pressable
                    key={sym}
                    onPress={() => {
                      setSelectedSymbol(sym)
                    }}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 4,
                      borderRadius: 999,
                      backgroundColor: effectiveSymbol === sym ? palette.surface : 'transparent',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: effectiveSymbol === sym ? '700' : '500',
                        color: effectiveSymbol === sym ? palette.ink : palette.muted,
                      }}
                    >
                      {sym}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: palette.subtle,
                borderRadius: 14,
                paddingHorizontal: 14,
                paddingVertical: 10,
              }}
            >
              <Text style={{ fontSize: 22, fontWeight: '700', color: palette.accent, marginRight: 6 }}>
                ₦
              </Text>
              <TextInput
                value={amountNgnStr}
                onChangeText={setAmountNgnStr}
                keyboardType="numeric"
                placeholder="5000"
                placeholderTextColor={palette.muted}
                style={[TABULAR_NUMS, { flex: 1, fontSize: 24, fontWeight: '700', color: palette.ink }]}
              />
            </View>

            <View style={{ flexDirection: 'row', gap: 7 }}>
              {QUICK_SEND_NGN.map((amt) => (
                <Pressable
                  key={amt}
                  onPress={() => {
                    setAmountNgnStr(String(amt))
                  }}
                  style={{
                    flex: 1,
                    backgroundColor: palette.subtle,
                    borderRadius: 999,
                    paddingVertical: 6,
                    alignItems: 'center',
                  }}
                >
                  <Text style={[TABULAR_NUMS, { fontSize: 11, fontWeight: '600', color: palette.ink }]}>
                    ₦{amt / 1000}k
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={[TABULAR_NUMS, { fontSize: 13, fontWeight: '600', color: palette.accent }]}>
              {tokenQty > 0
                ? `≈ ${tokenQty.toFixed(effectiveSymbol === 'USDC' ? 2 : 5)} ${effectiveSymbol}`
                : 'Fetching live CoinGecko rate...'}
              {tokenRate ? ` · 1 ${effectiveSymbol} = ${formatNgn(tokenRate.priceNgn)}` : ''}
            </Text>

            <TextInput
              value={memo}
              onChangeText={setMemo}
              placeholder="Optional note (e.g. Lunch split)"
              placeholderTextColor={palette.muted}
              style={{
                backgroundColor: palette.subtle,
                borderRadius: 12,
                paddingHorizontal: 13,
                paddingVertical: 10,
                fontSize: 13,
                color: palette.ink,
              }}
            />
          </View>

          <View style={{ gap: 8 }}>
            <Pressable
              disabled={sending || !recipientInput.trim() || parsedNgn <= 0}
              onPress={() => void handleSend()}
              style={({ pressed }) => [
                {
                  backgroundColor: recipientInput.trim() && parsedNgn > 0 ? palette.accent : palette.hairline,
                  borderRadius: 16,
                  paddingVertical: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                },
                pressed && PRESS_FEEDBACK,
              ]}
            >
              {sending ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Ionicons name="paper-plane-outline" size={18} color="#FFFFFF" />
              )}
              <Text style={[TABULAR_NUMS, { fontSize: 15, fontWeight: '700', color: '#FFFFFF' }]}>
                {sending ? 'Sending...' : `Send ${formatNgn(parsedNgn)}`}
              </Text>
            </Pressable>
            {stage ? (
              <Text style={{ fontSize: 12, color: palette.accent, textAlign: 'center' }}>{stage}</Text>
            ) : (
              <Text style={{ fontSize: 11, color: palette.muted, textAlign: 'center' }}>
                Solana {clusterMode} · Approved directly in your wallet
              </Text>
            )}
          </View>
        </>
      )}

      <CoinGeckoAttribution observedAt={ratesQuery.data?.observedAt} />
    </ScrollView>
  )
}

function Row({
  label,
  value,
  palette,
}: {
  label: string
  value: string
  palette: (typeof OWODA_COLORS)['light'] | (typeof OWODA_COLORS)['dark']
}) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Text style={{ fontSize: 12, color: palette.muted }}>{label}</Text>
      <Text style={[TABULAR_NUMS, { fontSize: 12, fontWeight: '600', color: palette.ink }]}>{value}</Text>
    </View>
  )
}
