import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { CameraView, useCameraPermissions } from 'expo-camera'
import * as Haptics from 'expo-haptics'
import { router, useLocalSearchParams } from 'expo-router'
import { useToast } from 'heroui-native/toast'
import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  ScrollView,
  Share,
  Text,
  TextInput,
  View,
} from 'react-native'
import QRCode from 'react-native-qrcode-svg'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { owodaApi, type CreateInvoiceResponse } from './data-access/owoda-api'
import {
  setSoundboxEnabled,
  useBusinessInfo,
  useOwodaMode,
  useSoundboxEnabled,
} from './data-access/owoda-store'
import {
  clusterIdToMode,
  useCoreMarketRates,
  useCreateInvoice,
  useInvoiceDetail,
} from './data-access/use-owoda-queries'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { ModeTogglePill } from './ui/mode-toggle-pill'
import { NairaAmount } from './ui/naira-amount'
import { OWODA_COLORS, TABULAR_NUMS } from './ui/owoda-tokens'
import { formatNgn } from './util/format-ngn'
import { triggerLocalNotification } from './util/register-push-notifications'
import { announcePaymentReceived } from './util/soundbox'

const QUICK_NAIRA_AMOUNTS = [2000, 5000, 15000, 50000]
const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['00', '0', 'BACK'],
] as const

export function OwodaPayScreen() {
  const mode = useOwodaMode()
  return mode === 'MERCHANT' ? <MerchantPosView /> : <BuyerScannerView />
}

function BuyerScannerView() {
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const { toast } = useToast()

  const [permission, requestPermission] = useCameraPermissions()
  const [torch, setTorch] = useState(false)
  const [manualInput, setManualInput] = useState('')
  const [resolving, setResolving] = useState(false)
  const [resolvedSkr, setResolvedSkr] = useState<{ domain: string; address: string } | null>(null)
  const [scannedLock, setScannedLock] = useState(false)

  function handlePayload(raw: string) {
    const trimmed = raw.trim()
    if (!trimmed) return

    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed) as { app?: string; invoiceId?: string }
        if (parsed.app === 'owoda' && parsed.invoiceId) {
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
          router.push({ pathname: '/pay/invoice/[id]', params: { id: parsed.invoiceId } })
          setTimeout(() => setScannedLock(false), 1800)
          return
        }
      } catch {
        // fall through
      }
    }

    if (trimmed.startsWith('solana:')) {
      const memoMatch = trimmed.match(/memo=owoda%3A([a-zA-Z0-9_-]+)|memo=owoda:([a-zA-Z0-9_-]+)/)
      const invoiceId = memoMatch?.[1] ?? memoMatch?.[2]
      if (invoiceId) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        router.push({ pathname: '/pay/invoice/[id]', params: { id: invoiceId } })
        setTimeout(() => setScannedLock(false), 1800)
        return
      }
    }

    if (/^c[a-z0-9]{20,30}$/i.test(trimmed)) {
      router.push({ pathname: '/pay/invoice/[id]', params: { id: trimmed } })
      setTimeout(() => setScannedLock(false), 1800)
      return
    }

    if (trimmed.toLowerCase().endsWith('.skr')) {
      setResolving(true)
      owodaApi
        .resolveSkrDomain(trimmed)
        .then((res) => {
          setResolvedSkr({ domain: res.domain, address: res.address })
        })
        .catch((err) => {
          toast.show({
            label: 'Domain lookup failed',
            description: err instanceof Error ? err.message : String(err),
            variant: 'danger',
            placement: 'bottom',
          })
        })
        .finally(() => {
          setResolving(false)
          setScannedLock(false)
        })
      return
    }

    if (trimmed.length >= 32 && trimmed.length <= 44 && !trimmed.includes(' ')) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
      router.push({ pathname: '/pay/token/[mint]', params: { mint: trimmed } })
      setTimeout(() => setScannedLock(false), 1800)
      return
    }

    toast.show({
      label: 'Unrecognized code',
      description: 'Scan an Owoda QR, paste an Invoice ID, a .skr domain, or a Solana token mint.',
      variant: 'warning',
      placement: 'bottom',
    })
    setTimeout(() => setScannedLock(false), 1400)
  }

  return (
    <View style={{ flex: 1, backgroundColor: palette.canvas }}>
      {/* Full-Bleed Camera Viewfinder Zone */}
      <View style={{ flex: 1, minHeight: 330, backgroundColor: '#0A0E0C', position: 'relative' }}>
        {permission?.granted ? (
          <CameraView
            style={{ flex: 1 }}
            facing="back"
            enableTorch={torch}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={({ data }) => {
              if (scannedLock) return
              setScannedLock(true)
              handlePayload(data)
            }}
          />
        ) : (
          <View
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 32,
              gap: 14,
              backgroundColor: '#111815',
            }}
          >
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: '#1A2420',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="camera-outline" size={26} color="#22C58B" />
            </View>
            <View style={{ alignItems: 'center', gap: 4 }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: '#F4F7F5' }}>
                Enable Camera to Scan
              </Text>
              <Text style={{ fontSize: 12, color: '#94A69D', textAlign: 'center', lineHeight: 18 }}>
                Scan merchant payment QR codes or check any token before spending.
              </Text>
            </View>
            <Pressable
              onPress={() => void requestPermission()}
              style={{
                backgroundColor: OWODA_COLORS.dark.accent,
                paddingHorizontal: 20,
                paddingVertical: 11,
                borderRadius: 12,
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: '700', color: '#FFFFFF' }}>
                Allow Camera Access
              </Text>
            </Pressable>
          </View>
        )}

        {/* Top Floating Controls Overlay */}
        <View
          style={{
            position: 'absolute',
            top: 12,
            left: 16,
            right: 16,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View
            style={{
              backgroundColor: 'rgba(12, 18, 14, 0.72)',
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 999,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#FFFFFF' }}>Scan &amp; Pay</Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {permission?.granted ? (
              <Pressable
                onPress={() => {
                  setTorch((v) => !v)
                }}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: torch ? '#16A36D' : 'rgba(12, 18, 14, 0.72)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name={torch ? 'flash' : 'flash-outline'} size={16} color="#FFFFFF" />
              </Pressable>
            ) : null}
            <ModeTogglePill />
          </View>
        </View>

        {/* Crisp 4-Corner Scan Reticle */}
        {permission?.granted ? (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
            }}
          >
            <View style={{ width: 210, height: 210, position: 'relative' }}>
              <Corner position="tl" />
              <Corner position="tr" />
              <Corner position="bl" />
              <Corner position="br" />
            </View>
            <View
              style={{
                backgroundColor: 'rgba(12, 18, 14, 0.68)',
                paddingHorizontal: 14,
                paddingVertical: 6,
                borderRadius: 999,
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: '600', color: '#E5EBE7' }}>
                Align Merchant QR or Token Address
              </Text>
            </View>
          </View>
        ) : null}
      </View>

      {/* Bottom Manual Entry & Quick Audit Sheet */}
      <ScrollView
        style={{
          maxHeight: 285,
          backgroundColor: palette.surface,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          marginTop: -18,
          borderTopWidth: 1,
          borderColor: palette.hairline,
        }}
        contentContainerStyle={{ padding: 18, gap: 14 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: palette.hairline }} />

        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: palette.ink }}>
              Manual Entry
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Pressable onPress={() => router.push('/pay/request')}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: palette.ink }}>
                  Split / Request
                </Text>
              </Pressable>
              <Pressable onPress={() => router.push('/pay/send')}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: palette.accent }}>
                  Send in ₦ →
                </Text>
              </Pressable>
            </View>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: palette.subtle,
              borderRadius: 14,
              paddingLeft: 14,
              paddingRight: 6,
              paddingVertical: 5,
            }}
          >
            <TextInput
              value={manualInput}
              onChangeText={(t) => {
                setManualInput(t)
                setResolvedSkr(null)
              }}
              placeholder="Invoice ID, token address, or tola.skr"
              placeholderTextColor={palette.muted}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="go"
              onSubmitEditing={() => handlePayload(manualInput)}
              style={{ flex: 1, fontSize: 13, color: palette.ink, paddingVertical: 8 }}
            />
            <Pressable
              disabled={resolving || !manualInput.trim()}
              onPress={() => handlePayload(manualInput)}
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: manualInput.trim() ? palette.accent : palette.hairline,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {resolving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
              )}
            </Pressable>
          </View>

          {resolvedSkr ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: palette.accentSoft,
                borderRadius: 12,
                paddingHorizontal: 12,
                paddingVertical: 10,
              }}
            >
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: palette.accent }}>
                  {resolvedSkr.domain} · Verified address
                </Text>
                <Text
                  selectable
                  style={{ fontSize: 11, color: palette.ink, fontFamily: 'monospace', marginTop: 2 }}
                  numberOfLines={1}
                >
                  {resolvedSkr.address}
                </Text>
              </View>
              <Pressable
                onPress={() => void Share.share({ message: resolvedSkr.address })}
                style={{ padding: 6 }}
              >
                <Ionicons name="share-outline" size={16} color={palette.accent} />
              </Pressable>
            </View>
          ) : null}
        </View>

        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted }}>
            Quick Safety Check
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {[
              { label: 'SKR', mint: 'SKRbvo6Gf7GondiT3BbTfuRDPqLWei4j2Qy2NPGZhW3' },
              { label: 'USDC', mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v' },
              { label: 'BONK', mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263' },
              { label: 'JUP', mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN' },
            ].map((item) => (
              <Pressable
                key={item.label}
                onPress={() => router.push({ pathname: '/pay/token/[mint]', params: { mint: item.mint } })}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  backgroundColor: palette.subtle,
                  paddingHorizontal: 12,
                  paddingVertical: 7,
                  borderRadius: 999,
                }}
              >
                <Ionicons name="shield-checkmark-outline" size={13} color={palette.accent} />
                <Text style={{ fontSize: 12, fontWeight: '600', color: palette.ink }}>{item.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </View>
  )
}

function Corner({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) {
  const top = position.startsWith('t')
  const left = position.endsWith('l')
  return (
    <View
      style={{
        position: 'absolute',
        width: 26,
        height: 26,
        borderColor: '#FFFFFF',
        top: top ? 0 : undefined,
        bottom: top ? undefined : 0,
        left: left ? 0 : undefined,
        right: left ? undefined : 0,
        borderTopWidth: top ? 3 : 0,
        borderBottomWidth: top ? 0 : 3,
        borderLeftWidth: left ? 3 : 0,
        borderRightWidth: left ? 0 : 3,
        borderTopLeftRadius: top && left ? 10 : 0,
        borderTopRightRadius: top && !left ? 10 : 0,
        borderBottomLeftRadius: !top && left ? 10 : 0,
        borderBottomRightRadius: !top && !left ? 10 : 0,
      }}
    />
  )
}

function MerchantPosView() {
  const { account, connect } = useMobileWallet()
  const { cluster } = useAppCluster()
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const { toast } = useToast()

  const { businessName } = useBusinessInfo()
  const soundboxEnabled = useSoundboxEnabled()
  const clusterMode = clusterIdToMode(cluster.id)

  const [digits, setDigits] = useState('5000')
  const [selectedSymbol, setSelectedSymbol] = useState<'SOL' | 'USDC' | 'SKR'>('SOL')
  const [memo, setMemo] = useState('')
  const [created, setCreated] = useState<CreateInvoiceResponse | null>(null)
  const [nowMs, setNowMs] = useState(() => Date.now())

  const { fresh } = useLocalSearchParams<{ fresh?: string }>()
  const [lastFresh, setLastFresh] = useState(fresh)
  if (fresh && fresh !== lastFresh) {
    setLastFresh(fresh)
    setCreated(null)
    setMemo('')
    setDigits('0')
  }

  const ratesQuery = useCoreMarketRates()
  const createInvoice = useCreateInvoice()

  const activeInvoiceQuery = useInvoiceDetail(created?.invoice.id, true)
  const liveInvoice = activeInvoiceQuery.data?.invoice ?? created?.invoice
  const liveStatus = liveInvoice?.status

  // Live 1-second countdown timer while awaiting customer payment
  useEffect(() => {
    if (!created || liveStatus !== 'PENDING') return
    const timer = setInterval(() => setNowMs(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [created, liveStatus])

  // Notify once when invoice settles on-chain (haptic + local notification + Owoda SoundBox voice)
  useEffect(() => {
    if (liveStatus === 'PAID' && created) {
      const settledNgn = liveInvoice?.payment?.amountNgnAtReceipt ?? created.invoice.amountNgn
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      void triggerLocalNotification(
        `Paid ${formatNgn(settledNgn)}`,
        `${created.invoice.tokenAmount} ${created.invoice.tokenSymbol} verified on Solana.`,
      )
      announcePaymentReceived({
        invoiceId: created.invoice.id,
        amountNgn: settledNgn,
        tokenSymbol: created.invoice.tokenSymbol,
        enabled: soundboxEnabled,
      })
    }
  }, [created, liveInvoice?.payment?.amountNgnAtReceipt, liveStatus, soundboxEnabled])

  const availableTokens: ('SOL' | 'USDC' | 'SKR')[] =
    clusterMode === 'mainnet' ? ['USDC', 'SOL', 'SKR'] : ['SOL', 'USDC']

  const effectiveSymbol = availableTokens.includes(selectedSymbol) ? selectedSymbol : availableTokens[0]
  const selectedRate = ratesQuery.data?.tokens.find((t) => t.symbol === effectiveSymbol)
  const parsedAmountNgn = Number(digits) || 0
  const estimatedQty =
    selectedRate && selectedRate.priceNgn > 0 ? parsedAmountNgn / selectedRate.priceNgn : 0

  function pressKey(key: string) {
    Keyboard.dismiss()
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    if (key === 'BACK') {
      setDigits((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)))
      return
    }
    setDigits((prev) => {
      const next = prev === '0' ? (key === '00' ? '0' : key) : `${prev}${key}`
      return next.length > 8 ? prev : next
    })
  }

  async function handleGenerate() {
    if (!account) return
    if (parsedAmountNgn <= 0) {
      toast.show({
        label: 'Enter an amount',
        description: 'Key in a Naira amount greater than ₦0.',
        variant: 'warning',
        placement: 'bottom',
      })
      return
    }

    try {
      const res = await createInvoice.mutateAsync({
        merchantAddress: account.address.toString(),
        merchantName: businessName || 'Owoda Merchant',
        amountNgn: parsedAmountNgn,
        tokenSymbolOrMint: effectiveSymbol,
        cluster: clusterMode,
        memo: memo.trim() || undefined,
      })
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      setNowMs(Date.now())
      setCreated(res)
    } catch (err) {
      toast.show({
        label: 'Could not create invoice',
        description: err instanceof Error ? err.message : String(err),
        variant: 'danger',
        placement: 'bottom',
      })
    }
  }

  if (!account) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.canvas, paddingHorizontal: 18, paddingTop: 10, gap: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 22, fontWeight: '800', letterSpacing: -0.6, color: palette.ink }}>
            POS Terminal
          </Text>
          <ModeTogglePill />
        </View>
        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 20,
            padding: 22,
            gap: 14,
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: '700', color: palette.ink }}>
            Connect receiving wallet
          </Text>
          <Text style={{ fontSize: 13, lineHeight: 19, color: palette.muted }}>
            Payments settle directly to your non-custodial Solana wallet with live CoinGecko Naira accounting.
          </Text>
          <WalletUiConnectButton connect={connect}>Connect Wallet</WalletUiConnectButton>
        </View>
      </View>
    )
  }

  // Active POS Slip / Confirmed Receipt State
  if (created && liveInvoice) {
    const expiresMs = new Date(created.invoice.expiresAt).getTime()
    const totalWindowMs = Math.max(1, expiresMs - new Date(created.invoice.createdAt).getTime())
    const remainingMs = Math.max(0, expiresMs - nowMs)
    const remainingSec = Math.floor(remainingMs / 1000)
    const mins = Math.floor(remainingSec / 60)
    const secs = remainingSec % 60
    const progressPct = Math.min(100, Math.max(0, (remainingMs / totalWindowMs) * 100))

    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: palette.canvas }}
        contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 10, paddingBottom: 32, gap: 18 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Pressable
            onPress={() => {
              setCreated(null)
              setMemo('')
            }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
          >
            <Ionicons name="arrow-back" size={19} color={palette.ink} />
            <Text style={{ fontSize: 14, fontWeight: '700', color: palette.ink }}>Keypad</Text>
          </Pressable>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Pressable
              onPress={() => {
                setSoundboxEnabled(!soundboxEnabled)
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
                backgroundColor: soundboxEnabled ? palette.accentSoft : palette.subtle,
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 999,
              }}
            >
              <Ionicons
                name={soundboxEnabled ? 'volume-high-outline' : 'volume-mute-outline'}
                size={14}
                color={soundboxEnabled ? palette.accent : palette.muted}
              />
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '700',
                  color: soundboxEnabled ? palette.accent : palette.muted,
                }}
              >
                {soundboxEnabled ? 'SoundBox' : 'Muted'}
              </Text>
            </Pressable>
            <ModeTogglePill />
          </View>
        </View>

        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 24,
            padding: 22,
            alignItems: 'center',
            gap: 16,
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          {/* Slip Status Pill */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor:
                liveStatus === 'PAID'
                  ? palette.accentSoft
                  : liveStatus === 'EXPIRED'
                    ? palette.dangerSoft
                    : palette.subtle,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 999,
            }}
          >
            <View
              style={{
                width: 7,
                height: 7,
                borderRadius: 4,
                backgroundColor:
                  liveStatus === 'PAID'
                    ? palette.positive
                    : liveStatus === 'EXPIRED'
                      ? palette.danger
                      : palette.caution,
              }}
            />
            <Text
              style={{
                fontSize: 11,
                fontWeight: '700',
                color:
                  liveStatus === 'PAID'
                    ? palette.positive
                    : liveStatus === 'EXPIRED'
                      ? palette.danger
                      : palette.ink,
              }}
            >
              {liveStatus === 'PAID'
                ? 'Payment Confirmed on Solana'
                : liveStatus === 'EXPIRED'
                  ? 'Invoice Expired'
                  : 'Listening on Solana...'}
            </Text>
          </View>

          <View style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 13, fontWeight: '600', color: palette.muted }}>
              {created.invoice.merchantName}
            </Text>
            <NairaAmount amount={created.invoice.amountNgn} size="xl" color={palette.ink} align="center" />
            <Text style={[TABULAR_NUMS, { fontSize: 14, fontWeight: '700', color: palette.accent }]}>
              {created.invoice.tokenAmount} {created.invoice.tokenSymbol} · {created.invoice.cluster}
            </Text>
          </View>

          {liveStatus === 'PAID' && liveInvoice.payment ? (
            <View
              style={{
                width: '100%',
                backgroundColor: palette.subtle,
                borderRadius: 16,
                padding: 16,
                gap: 10,
              }}
            >
              <SlipRow label="Receipt Value" value={formatNgn(liveInvoice.payment.amountNgnAtReceipt)} palette={palette} />
              <SlipRow label="Payer" value={ellipsify(liveInvoice.payment.payerAddress, 6)} palette={palette} />
              <SlipRow label="Signature" value={ellipsify(liveInvoice.payment.signature, 8)} palette={palette} />
            </View>
          ) : (
            <>
              <View
                style={{
                  backgroundColor: '#FFFFFF',
                  padding: 18,
                  borderRadius: 20,
                  borderWidth: 1,
                  borderColor: '#E4E7E3',
                }}
              >
                <QRCode value={created.qrPayload} size={215} color="#0C120E" backgroundColor="#FFFFFF" />
              </View>

              {/* Countdown Bar */}
              <View style={{ width: '100%', gap: 6 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 11, color: palette.muted }}>Quote locked</Text>
                  <Text style={[TABULAR_NUMS, { fontSize: 11, fontWeight: '700', color: palette.ink }]}>
                    Expires in {mins}:{secs.toString().padStart(2, '0')}
                  </Text>
                </View>
                <View style={{ height: 4, borderRadius: 2, backgroundColor: palette.subtle, overflow: 'hidden' }}>
                  <View style={{ width: `${progressPct}%`, height: '100%', backgroundColor: palette.accent }} />
                </View>
              </View>
            </>
          )}

          <Text selectable style={{ fontFamily: 'monospace', fontSize: 11, color: palette.muted }}>
            Ref: {created.invoice.id}
          </Text>

          <View style={{ width: '100%', flexDirection: 'row', gap: 10 }}>
            <Pressable
              onPress={() =>
                void Share.share({
                  message:
                    liveStatus === 'PAID' && liveInvoice.payment
                      ? `Owoda Verified Receipt\nMerchant: ${created.invoice.merchantName}\nAmount: ${formatNgn(liveInvoice.payment.amountNgnAtReceipt)} (${created.invoice.tokenAmount} ${created.invoice.tokenSymbol})\nTx: ${liveInvoice.payment.signature}`
                      : `Pay ${created.invoice.merchantName} ${formatNgn(created.invoice.amountNgn)} (${created.invoice.tokenAmount} ${created.invoice.tokenSymbol}) on Owoda.\nInvoice ID: ${created.invoice.id}\nSolana Pay: ${created.solanaPayUrl}`,
                })
              }
              style={{
                flex: 1,
                backgroundColor: palette.accent,
                borderRadius: 14,
                paddingVertical: 13,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <Ionicons name="share-outline" size={16} color="#FFFFFF" />
              <Text style={{ fontSize: 13, fontWeight: '700', color: '#FFFFFF' }}>
                {liveStatus === 'PAID' ? 'Share Receipt' : 'Share Link'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                if (liveStatus === 'PAID' || liveStatus === 'EXPIRED') {
                  setCreated(null)
                  setMemo('')
                  setDigits('0')
                } else {
                  router.push({ pathname: '/pay/invoice/[id]', params: { id: created.invoice.id } })
                }
              }}
              style={{
                flex: 1,
                backgroundColor: palette.subtle,
                borderRadius: 14,
                paddingVertical: 13,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>
                {liveStatus === 'PAID' || liveStatus === 'EXPIRED' ? 'New Invoice' : 'Open Checkout'}
              </Text>
            </Pressable>
          </View>
        </View>

        <CoinGeckoAttribution observedAt={ratesQuery.data?.observedAt} />
      </ScrollView>
    )
  }

  // Dedicated Phone-Native POS Naira Keypad (Zero Soft Keyboard!)
  return (
    <View style={{ flex: 1, backgroundColor: palette.canvas, paddingHorizontal: 18, paddingTop: 10, paddingBottom: 14, justifyContent: 'space-between' }}>
      {/* Top Bar */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <Text style={{ fontSize: 18, fontWeight: '800', letterSpacing: -0.4, color: palette.ink }}>
            {businessName || 'Owoda POS'}
          </Text>
          <Text style={{ fontSize: 11, color: palette.muted }}>
            Solana {clusterMode} · Direct to wallet
          </Text>
        </View>
        <ModeTogglePill />
      </View>

      {/* Center Amount & Live CoinGecko Conversion Display */}
      <View style={{ alignItems: 'center', gap: 10, paddingVertical: 8 }}>
        {/* Token Segmented Selector */}
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: palette.subtle,
            borderRadius: 999,
            padding: 3,
          }}
        >
          {availableTokens.map((sym) => (
            <Pressable
              key={sym}
              onPress={() => {
                setSelectedSymbol(sym)
              }}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 5,
                borderRadius: 999,
                backgroundColor: effectiveSymbol === sym ? palette.surface : 'transparent',
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: effectiveSymbol === sym ? '700' : '500',
                  color: effectiveSymbol === sym ? palette.ink : palette.muted,
                }}
              >
                {sym}
              </Text>
            </Pressable>
          ))}
        </View>

        <NairaAmount amount={parsedAmountNgn} size="hero" color={palette.ink} align="center" />

        <Text style={[TABULAR_NUMS, { fontSize: 13, fontWeight: '600', color: palette.accent }]}>
          {estimatedQty > 0
            ? `≈ ${estimatedQty.toFixed(effectiveSymbol === 'USDC' ? 2 : 5)} ${effectiveSymbol}`
            : 'Fetching CoinGecko rate...'}
          {selectedRate ? ` · 1 ${effectiveSymbol} = ${formatNgn(selectedRate.priceNgn)}` : ''}
        </Text>

        {/* Quick Fill Chips */}
        <View style={{ flexDirection: 'row', gap: 7, marginTop: 2 }}>
          {QUICK_NAIRA_AMOUNTS.map((amt) => (
            <Pressable
              key={amt}
              onPress={() => {
                Keyboard.dismiss()
                setDigits(String(amt))
              }}
              style={{
                backgroundColor: palette.surface,
                borderWidth: 1,
                borderColor: palette.hairline,
                paddingHorizontal: 12,
                paddingVertical: 5,
                borderRadius: 999,
              }}
            >
              <Text style={[TABULAR_NUMS, { fontSize: 11, fontWeight: '600', color: palette.ink }]}>
                ₦{amt / 1000}k
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Compact Always-Visible Description Field */}
        <View
          style={{
            width: '100%',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            backgroundColor: palette.surface,
            borderWidth: 1,
            borderColor: memo.trim() ? palette.accent : palette.hairline,
            borderRadius: 12,
            paddingHorizontal: 12,
            height: 40,
          }}
        >
          <Ionicons name="create-outline" size={15} color={memo.trim() ? palette.accent : palette.muted} />
          <TextInput
            value={memo}
            onChangeText={setMemo}
            placeholder="Add description (e.g. Jollof & Drinks) — optional"
            placeholderTextColor={palette.muted}
            returnKeyType="done"
            maxLength={80}
            style={{
              flex: 1,
              fontSize: 13,
              color: palette.ink,
              paddingVertical: 0,
            }}
          />
          {memo.length > 0 ? (
            <Pressable hitSlop={8} onPress={() => setMemo('')}>
              <Ionicons name="close-circle" size={16} color={palette.muted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Edge-to-Edge Tactile Numeric Keypad */}
      <View style={{ gap: 6 }}>
        {KEYPAD_ROWS.map((row, rIdx) => (
          <View key={rIdx} style={{ flexDirection: 'row', gap: 7 }}>
            {row.map((key) => (
              <Pressable
                key={key}
                onPress={() => pressKey(key)}
                onLongPress={key === 'BACK' ? () => setDigits('0') : undefined}
                style={({ pressed }) => ({
                  flex: 1,
                  height: 49,
                  borderRadius: 13,
                  backgroundColor: pressed ? palette.subtle : palette.surface,
                  alignItems: 'center',
                  justifyContent: 'center',
                })}
              >
                {key === 'BACK' ? (
                  <Ionicons name="backspace-outline" size={22} color={palette.ink} />
                ) : (
                  <Text style={[TABULAR_NUMS, { fontSize: 22, fontWeight: '600', color: palette.ink }]}>
                    {key}
                  </Text>
                )}
              </Pressable>
            ))}
          </View>
        ))}

        <Pressable
          disabled={createInvoice.isPending || parsedAmountNgn <= 0}
          onPress={() => void handleGenerate()}
          style={{
            marginTop: 4,
            backgroundColor: parsedAmountNgn > 0 ? palette.accent : palette.hairline,
            borderRadius: 16,
            paddingVertical: 16,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {createInvoice.isPending ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={[TABULAR_NUMS, { fontSize: 16, fontWeight: '700', color: '#FFFFFF' }]}>
              Charge {formatNgn(parsedAmountNgn)}
            </Text>
          )}
        </Pressable>

        <CoinGeckoAttribution observedAt={ratesQuery.data?.observedAt} />
      </View>
    </View>
  )
}

function SlipRow({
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
      <Text style={[TABULAR_NUMS, { fontSize: 12, fontWeight: '700', color: palette.ink }]}>{value}</Text>
    </View>
  )
}
