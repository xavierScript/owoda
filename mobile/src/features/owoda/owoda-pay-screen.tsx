import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { CameraView, useCameraPermissions } from 'expo-camera'
import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Share,
  Text,
  TextInput,
  View,
} from 'react-native'
import QRCode from 'react-native-qrcode-svg'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { owodaApi, type CreateInvoiceResponse } from './data-access/owoda-api'
import { useBusinessInfo, useOwodaMode } from './data-access/owoda-store'
import {
  clusterIdToMode,
  useCoreMarketRates,
  useCreateInvoice,
  useInvoiceDetail,
} from './data-access/use-owoda-queries'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { ModeTogglePill } from './ui/mode-toggle-pill'
import { formatNgn } from './util/format-ngn'
import { triggerLocalNotification } from './util/register-push-notifications'

const QUICK_NAIRA_AMOUNTS = [1500, 5000, 15000, 50000]

export function OwodaPayScreen() {
  const mode = useOwodaMode()
  return mode === 'MERCHANT' ? <MerchantPosView /> : <BuyerScannerView />
}

function BuyerScannerView() {
  const [permission, requestPermission] = useCameraPermissions()
  const [scannerOpen, setScannerOpen] = useState(false)
  const [manualInput, setManualInput] = useState('')
  const [resolving, setResolving] = useState(false)
  const [resolvedSkr, setResolvedSkr] = useState<{ domain: string; address: string } | null>(null)
  const [scannedLock, setScannedLock] = useState(false)

  function handlePayload(raw: string) {
    const trimmed = raw.trim()
    if (!trimmed) return

    // 1. Owoda JSON QR payload
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed) as { app?: string; invoiceId?: string }
        if (parsed.app === 'owoda' && parsed.invoiceId) {
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
          setScannerOpen(false)
          router.push({ pathname: '/pay/invoice/[id]', params: { id: parsed.invoiceId } })
          return
        }
      } catch {
        // fall through
      }
    }

    // 2. Solana Pay URI containing owoda:<id> memo
    if (trimmed.startsWith('solana:')) {
      const memoMatch = trimmed.match(/memo=owoda%3A([a-zA-Z0-9_-]+)|memo=owoda:([a-zA-Z0-9_-]+)/)
      const invoiceId = memoMatch?.[1] ?? memoMatch?.[2]
      if (invoiceId) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        setScannerOpen(false)
        router.push({ pathname: '/pay/invoice/[id]', params: { id: invoiceId } })
        return
      }
    }

    // 3. Direct Invoice ID (cuid starts with 'c' and ~25 chars)
    if (/^c[a-z0-9]{20,30}$/i.test(trimmed)) {
      setScannerOpen(false)
      router.push({ pathname: '/pay/invoice/[id]', params: { id: trimmed } })
      return
    }

    // 4. .skr Seeker domain — live forward resolution (never cached!)
    if (trimmed.toLowerCase().endsWith('.skr')) {
      setResolving(true)
      owodaApi
        .resolveSkrDomain(trimmed)
        .then((res) => {
          setResolvedSkr({ domain: res.domain, address: res.address })
        })
        .catch((err) => {
          Alert.alert('Could not resolve .skr domain', err instanceof Error ? err.message : String(err))
        })
        .finally(() => setResolving(false))
      return
    }

    // 5. Solana SPL Token Mint / Address -> Open CoinGecko Safety Check & Token Intelligence!
    if (trimmed.length >= 32 && trimmed.length <= 44 && !trimmed.includes(' ')) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
      setScannerOpen(false)
      router.push({ pathname: '/pay/token/[mint]', params: { mint: trimmed } })
      return
    }

    Alert.alert(
      'Unrecognized Code',
      'Scan an Owoda Merchant QR, paste an Invoice ID, a .skr Seeker domain, or any Solana token mint address.',
    )
  }

  async function openCamera() {
    if (!permission?.granted) {
      const result = await requestPermission()
      if (!result.granted) {
        Alert.alert('Camera Permission Needed', 'Allow camera access to scan merchant QR codes and token addresses.')
        return
      }
    }
    setScannedLock(false)
    setScannerOpen(true)
  }

  return (
    <ScrollView
      className="flex-1 bg-neutral-50 dark:bg-[#060A08]"
      contentContainerClassName="gap-5 px-4 pb-10 pt-3"
    >
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="text-2xl font-extrabold text-neutral-900 dark:text-white">Scan &amp; Pay</Text>
          <Text className="text-xs text-neutral-500">Pay Lagos merchants or safety-check any token</Text>
        </View>
        <ModeTogglePill />
      </View>

      {/* Camera QR Scanner Card */}
      {scannerOpen ? (
        <View className="overflow-hidden rounded-3xl border border-emerald-500 bg-black">
          <View style={{ height: 320 }}>
            <CameraView
              style={{ flex: 1 }}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={({ data }) => {
                if (scannedLock) return
                setScannedLock(true)
                handlePayload(data)
              }}
            />
          </View>
          <View className="flex-row items-center justify-between bg-neutral-900 px-4 py-3">
            <Text className="text-xs text-emerald-300">Point at Owoda Merchant QR or Token Mint QR</Text>
            <Pressable
              onPress={() => setScannerOpen(false)}
              className="rounded-full bg-white/10 px-3 py-1.5"
            >
              <Text className="text-xs font-bold text-white">Close</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          onPress={() => void openCamera()}
          className="items-center gap-3 rounded-3xl border-2 border-dashed border-emerald-500/60 bg-emerald-50/70 px-6 py-8 dark:bg-emerald-950/30"
        >
          <View className="h-16 w-16 items-center justify-center rounded-full bg-emerald-600">
            <Ionicons name="scan" size={32} color="#FFFFFF" />
          </View>
          <Text className="text-lg font-bold text-neutral-900 dark:text-white">
            Open Camera QR Scanner
          </Text>
          <Text className="text-center text-xs leading-5 text-neutral-600 dark:text-neutral-300">
            Scan a merchant&apos;s Solana Pay ₦ invoice to verify &amp; pay, or scan any SPL token QR for an instant CoinGecko safety check.
          </Text>
        </Pressable>
      )}

      {/* Manual Entry: Invoice ID, Token Mint, or .skr Domain */}
      <View className="gap-3 rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <Text className="text-sm font-bold text-neutral-900 dark:text-white">
          Paste Invoice ID, Token Mint, or .skr Name
        </Text>
        <TextInput
          value={manualInput}
          onChangeText={(t) => {
            setManualInput(t)
            setResolvedSkr(null)
          }}
          placeholder="Invoice ID, SPL mint address, or tola.skr"
          placeholderTextColor="#9CA3AF"
          autoCapitalize="none"
          autoCorrect={false}
          className="rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-3 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
        />
        <Pressable
          disabled={resolving || !manualInput.trim()}
          onPress={() => handlePayload(manualInput)}
          className={`items-center rounded-xl py-3 ${
            manualInput.trim() ? 'bg-emerald-600' : 'bg-neutral-300 dark:bg-neutral-800'
          }`}
        >
          {resolving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="text-sm font-bold text-white">Lookup &amp; Verify</Text>
          )}
        </Pressable>

        {resolvedSkr ? (
          <View className="gap-1 rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-900 dark:bg-emerald-950/50">
            <Text className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
              Resolved {resolvedSkr.domain} (Live Mainnet)
            </Text>
            <Text className="font-mono text-xs text-neutral-700 dark:text-neutral-300">
              {resolvedSkr.address}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Quick Token Safety Check Shortcuts */}
      <View className="gap-2.5">
        <Text className="text-sm font-bold text-neutral-900 dark:text-white">
          Instant Scan-Before-You-Buy Checks
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {[
            { label: 'SKR (Seeker)', mint: 'SKRbvo6Gf7GondiT3BbTfuRDPqLWei4j2Qy2NPGZhW3' },
            { label: 'USDC', mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v' },
            { label: 'BONK', mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263' },
            { label: 'JUP', mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN' },
          ].map((item) => (
            <Pressable
              key={item.label}
              onPress={() => router.push({ pathname: '/pay/token/[mint]', params: { mint: item.mint } })}
              className="flex-row items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-2 dark:border-neutral-800 dark:bg-neutral-900"
            >
              <Ionicons name="shield-checkmark-outline" size={14} color="#059669" />
              <Text className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <CoinGeckoAttribution />
    </ScrollView>
  )
}

function MerchantPosView() {
  const { account, connect } = useMobileWallet()
  const { cluster } = useAppCluster()
  const { businessName } = useBusinessInfo()
  const clusterMode = clusterIdToMode(cluster.id)

  const [amountNgnStr, setAmountNgnStr] = useState('5000')
  const [selectedSymbol, setSelectedSymbol] = useState<'SOL' | 'USDC' | 'SKR'>('SOL')
  const [memo, setMemo] = useState('')
  const [created, setCreated] = useState<CreateInvoiceResponse | null>(null)

  const ratesQuery = useCoreMarketRates()
  const createInvoice = useCreateInvoice()

  // Auto-poll created invoice status so merchant sees live confirmation the second buyer pays!
  const activeInvoiceQuery = useInvoiceDetail(created?.invoice.id, true)
  const liveStatus = activeInvoiceQuery.data?.invoice.status ?? created?.invoice.status

  const selectedRate = ratesQuery.data?.tokens.find((t) => t.symbol === selectedSymbol)
  const parsedAmountNgn = Number(amountNgnStr.replace(/,/g, '')) || 0
  const estimatedQty =
    selectedRate && selectedRate.priceNgn > 0 ? parsedAmountNgn / selectedRate.priceNgn : 0

  const availableTokens: ('SOL' | 'USDC' | 'SKR')[] =
    clusterMode === 'mainnet' ? ['USDC', 'SOL', 'SKR'] : ['SOL', 'USDC']

  async function handleGenerate() {
    if (!account) return
    if (parsedAmountNgn <= 0) {
      Alert.alert('Enter an amount', 'Please enter a valid Naira invoice amount.')
      return
    }

    try {
      const res = await createInvoice.mutateAsync({
        merchantAddress: account.address.toString(),
        merchantName: businessName || 'Owoda Merchant',
        amountNgn: parsedAmountNgn,
        tokenSymbolOrMint: selectedSymbol,
        cluster: clusterMode,
        memo: memo.trim() || undefined,
      })
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      setCreated(res)
    } catch (err) {
      Alert.alert('Could not create invoice', err instanceof Error ? err.message : String(err))
    }
  }

  if (liveStatus === 'PAID' && created) {
    void triggerLocalNotification(
      `Paid ${formatNgn(created.invoice.amountNgn)}!`,
      `${created.invoice.tokenAmount} ${created.invoice.tokenSymbol} verified on Solana.`,
    )
  }

  return (
    <ScrollView
      className="flex-1 bg-neutral-50 dark:bg-[#060A08]"
      contentContainerClassName="gap-5 px-4 pb-10 pt-3"
    >
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="text-2xl font-extrabold text-neutral-900 dark:text-white">
            Merchant POS
          </Text>
          <Text className="text-xs text-neutral-500">Price in ₦ Naira, settle on Solana</Text>
        </View>
        <ModeTogglePill />
      </View>

      {!account ? (
        <View className="gap-4 rounded-3xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
          <Text className="text-base font-bold text-neutral-900 dark:text-white">
            Connect your merchant receiving wallet
          </Text>
          <Text className="text-xs text-neutral-500">
            Funds go directly to your non-custodial Solana wallet—Owoda never holds customer funds.
          </Text>
          <WalletUiConnectButton connect={connect}>Connect Wallet</WalletUiConnectButton>
        </View>
      ) : created ? (
        <View className="items-center gap-4 rounded-3xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
          <View
            className={`rounded-full px-3.5 py-1 ${
              liveStatus === 'PAID' ? 'bg-emerald-600' : 'bg-amber-500/20'
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                liveStatus === 'PAID' ? 'text-white' : 'text-amber-700 dark:text-amber-300'
              }`}
            >
              {liveStatus === 'PAID' ? '✓ PAYMENT CONFIRMED ON-CHAIN' : 'AWAITING CUSTOMER PAYMENT...'}
            </Text>
          </View>

          <View className="items-center">
            <Text className="text-3xl font-extrabold text-neutral-900 dark:text-white">
              {formatNgn(created.invoice.amountNgn)}
            </Text>
            <Text className="mt-0.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              {created.invoice.tokenAmount} {created.invoice.tokenSymbol} ({created.invoice.cluster})
            </Text>
            <Text className="mt-1 text-[11px] text-neutral-500">
              To {created.invoice.merchantName} ({ellipsify(created.invoice.merchantAddress, 5)})
            </Text>
          </View>

          <View className="rounded-2xl bg-white p-4 shadow-sm">
            <QRCode value={created.qrPayload} size={220} color="#052E16" backgroundColor="#FFFFFF" />
          </View>

          <Text className="text-center font-mono text-[11px] text-neutral-500">
            Invoice ID: {created.invoice.id}
          </Text>

          <View className="w-full flex-row gap-2.5">
            <Pressable
              onPress={() =>
                void Share.share({
                  message: `Pay ${created.invoice.merchantName} ${formatNgn(created.invoice.amountNgn)} (${created.invoice.tokenAmount} ${created.invoice.tokenSymbol}) on Owoda.\nInvoice ID: ${created.invoice.id}\nSolana Pay: ${created.solanaPayUrl}`,
                })
              }
              className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-3"
            >
              <Ionicons name="share-social" size={16} color="#FFFFFF" />
              <Text className="text-xs font-bold text-white">Share Request</Text>
            </Pressable>
            <Pressable
              onPress={() =>
                router.push({ pathname: '/pay/invoice/[id]', params: { id: created.invoice.id } })
              }
              className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-emerald-600 py-3"
            >
              <Ionicons name="eye" size={16} color="#059669" />
              <Text className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                Open Checkout
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => setCreated(null)}
            className="w-full items-center rounded-xl bg-neutral-100 py-3 dark:bg-neutral-800"
          >
            <Text className="text-xs font-bold text-neutral-700 dark:text-neutral-200">
              New Invoice
            </Text>
          </Pressable>
        </View>
      ) : (
        <View className="gap-4 rounded-3xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
          <View>
            <Text className="text-xs font-semibold uppercase text-neutral-500">Invoice Amount (NGN)</Text>
            <View className="mt-2 flex-row items-center rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-700 dark:bg-neutral-800">
              <Text className="mr-2 text-2xl font-extrabold text-emerald-600">₦</Text>
              <TextInput
                value={amountNgnStr}
                onChangeText={setAmountNgnStr}
                keyboardType="numeric"
                placeholder="15000"
                placeholderTextColor="#9CA3AF"
                className="flex-1 text-2xl font-extrabold text-neutral-900 dark:text-white"
              />
            </View>
            <View className="mt-2.5 flex-row gap-2">
              {QUICK_NAIRA_AMOUNTS.map((amt) => (
                <Pressable
                  key={amt}
                  onPress={() => {
                    void Haptics.selectionAsync()
                    setAmountNgnStr(String(amt))
                  }}
                  className="flex-1 items-center rounded-xl bg-neutral-100 py-2 dark:bg-neutral-800"
                >
                  <Text className="text-xs font-bold text-neutral-700 dark:text-neutral-200">
                    ₦{(amt / 1000).toFixed(amt % 1000 === 0 ? 0 : 1)}k
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View>
            <Text className="text-xs font-semibold uppercase text-neutral-500">
              Accepted Settlement Token ({clusterMode})
            </Text>
            <View className="mt-2 flex-row gap-2">
              {availableTokens.map((sym) => (
                <Pressable
                  key={sym}
                  onPress={() => setSelectedSymbol(sym)}
                  className={`flex-1 items-center rounded-xl border py-2.5 ${
                    selectedSymbol === sym
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60'
                      : 'border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900'
                  }`}
                >
                  <Text
                    className={`text-sm font-bold ${
                      selectedSymbol === sym
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    {sym}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View className="rounded-2xl bg-emerald-50 p-3.5 dark:bg-emerald-950/40">
            <Text className="text-[11px] text-emerald-800 dark:text-emerald-300">
              Live CoinGecko Conversion Estimate
            </Text>
            <Text className="mt-0.5 text-lg font-extrabold text-emerald-900 dark:text-white">
              {estimatedQty > 0 ? `${estimatedQty.toFixed(selectedSymbol === 'USDC' ? 2 : 5)} ${selectedSymbol}` : 'Fetching rate...'}
            </Text>
            {selectedRate ? (
              <Text className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
                1 {selectedSymbol} = {formatNgn(selectedRate.priceNgn)}
              </Text>
            ) : null}
          </View>

          <TextInput
            value={memo}
            onChangeText={setMemo}
            placeholder="Optional note (e.g. Table 4 Jollof & Drinks)"
            placeholderTextColor="#9CA3AF"
            className="rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-3 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
          />

          <Pressable
            disabled={createInvoice.isPending}
            onPress={() => void handleGenerate()}
            className="items-center rounded-2xl bg-emerald-600 py-4"
          >
            {createInvoice.isPending ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="text-base font-bold text-white">Generate Payment QR</Text>
            )}
          </Pressable>
        </View>
      )}

      <CoinGeckoAttribution observedAt={ratesQuery.data?.observedAt} />
    </ScrollView>
  )
}
