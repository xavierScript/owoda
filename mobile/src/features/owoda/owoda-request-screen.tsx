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
import QRCode from 'react-native-qrcode-svg'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import type { CreateInvoiceResponse } from './data-access/owoda-api'
import {
  clusterIdToMode,
  useCoreMarketRates,
  useCreateInvoice,
  useInvoiceDetail,
  useResolveSkrAddressBackend,
} from './data-access/use-owoda-queries'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { NairaAmount } from './ui/naira-amount'
import { OWODA_COLORS, TABULAR_NUMS } from './ui/owoda-tokens'
import { ReturnBackHeader } from './ui/return-back-header'
import { formatNgn } from './util/format-ngn'

const QUICK_TOTALS = [10000, 25000, 50000, 100000]

export function OwodaRequestScreen() {
  const { from } = useLocalSearchParams<{ from?: string }>()
  const { account, connect } = useMobileWallet()
  const { cluster } = useAppCluster()
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const { toast } = useToast()

  const address = account?.address?.toString()
  const clusterMode = clusterIdToMode(cluster.id)

  const ratesQuery = useCoreMarketRates()
  const skrQuery = useResolveSkrAddressBackend(address)
  const createInvoice = useCreateInvoice()

  const [totalNgnStr, setTotalNgnStr] = useState('24000')
  const [splitCount, setSplitCount] = useState(2)
  const [selectedSymbol, setSelectedSymbol] = useState<'SOL' | 'USDC' | 'SKR'>('SOL')
  const [note, setNote] = useState('')
  const [created, setCreated] = useState<CreateInvoiceResponse | null>(null)

  const activeInvoiceQuery = useInvoiceDetail(created?.invoice.id, true)
  const liveStatus = activeInvoiceQuery.data?.invoice.status ?? created?.invoice.status

  const availableTokens: ('SOL' | 'USDC' | 'SKR')[] =
    clusterMode === 'mainnet' ? ['USDC', 'SOL', 'SKR'] : ['SOL', 'USDC']
  const effectiveSymbol = availableTokens.includes(selectedSymbol) ? selectedSymbol : availableTokens[0]
  const tokenRate = ratesQuery.data?.tokens.find((t) => t.symbol === effectiveSymbol)

  const totalNgn = Number(totalNgnStr.replace(/,/g, '')) || 0
  const perPersonNgn = splitCount > 0 ? Math.ceil(totalNgn / splitCount) : totalNgn
  const perPersonTokenQty =
    tokenRate && tokenRate.priceNgn > 0 ? perPersonNgn / tokenRate.priceNgn : 0

  async function handleCreateRequest() {
    if (!address) return
    if (perPersonNgn <= 0) {
      toast.show({
        label: 'Enter a valid amount',
        description: 'Total bill amount must be greater than ₦0.',
        variant: 'warning',
        placement: 'bottom',
      })
      return
    }

    const requesterName = skrQuery.data?.domain || ellipsify(address, 5)
    const cleanNote = note.trim()
    const splitLabel =
      splitCount > 1
        ? `Split 1/${splitCount} of ${formatNgn(totalNgn)}${cleanNote ? ` · ${cleanNote}` : ''}`
        : cleanNote || 'Owoda ₦ Request'

    try {
      const res = await createInvoice.mutateAsync({
        merchantAddress: address,
        merchantName: requesterName,
        amountNgn: perPersonNgn,
        tokenSymbolOrMint: effectiveSymbol,
        cluster: clusterMode,
        memo: splitLabel,
      })
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      setCreated(res)
    } catch (err) {
      toast.show({
        label: 'Could not create request',
        description: err instanceof Error ? err.message : String(err),
        variant: 'danger',
        placement: 'bottom',
      })
    }
  }

  if (!account || !address) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: palette.canvas }}
        contentContainerStyle={{ padding: 18, gap: 16 }}
      >
        <ReturnBackHeader from={from} title="Request & Split ₦" />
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
          <Text style={{ fontSize: 17, fontWeight: '700', color: palette.ink }}>
            Connect wallet to request or split ₦
          </Text>
          <Text style={{ fontSize: 13, color: palette.muted, lineHeight: 19 }}>
            Generate a live CoinGecko-quoted Solana Pay link or QR code so friends can settle their share directly to your wallet.
          </Text>
          <WalletUiConnectButton connect={connect}>Connect Solana Wallet</WalletUiConnectButton>
        </View>
      </ScrollView>
    )
  }

  if (created) {
    const shareMsg =
      splitCount > 1
        ? `Hey! Here's your 1/${splitCount} share (${formatNgn(created.invoice.amountNgn)} / ${created.invoice.tokenAmount} ${created.invoice.tokenSymbol})${note.trim() ? ` for ${note.trim()}` : ''} on Owoda.\nInvoice ID: ${created.invoice.id}\nSolana Pay: ${created.solanaPayUrl}`
        : `Pay ${created.invoice.merchantName} ${formatNgn(created.invoice.amountNgn)} (${created.invoice.tokenAmount} ${created.invoice.tokenSymbol})${note.trim() ? ` for ${note.trim()}` : ''} on Owoda.\nInvoice ID: ${created.invoice.id}\nSolana Pay: ${created.solanaPayUrl}`

    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: palette.canvas }}
        contentContainerStyle={{ padding: 18, gap: 18, paddingBottom: 36 }}
      >
        <ReturnBackHeader from={from} title="Request & Split ₦" />
        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 22,
            padding: 22,
            alignItems: 'center',
            gap: 16,
            borderWidth: 1,
            borderColor: liveStatus === 'PAID' ? palette.positive : palette.hairline,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: liveStatus === 'PAID' ? palette.accentSoft : palette.subtle,
              paddingHorizontal: 12,
              paddingVertical: 5,
              borderRadius: 999,
            }}
          >
            <View
              style={{
                width: 7,
                height: 7,
                borderRadius: 4,
                backgroundColor: liveStatus === 'PAID' ? palette.positive : palette.caution,
              }}
            />
            <Text
              style={{
                fontSize: 11,
                fontWeight: '700',
                color: liveStatus === 'PAID' ? palette.positive : palette.ink,
              }}
            >
              {liveStatus === 'PAID'
                ? 'Share Paid on Solana'
                : splitCount > 1
                  ? `Split Share (1 of ${splitCount})`
                  : 'Waiting for Payment'}
            </Text>
          </View>

          <View style={{ alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: palette.muted }}>
              {splitCount > 1 ? `Per Person (Total ${formatNgn(totalNgn)})` : 'Requested Amount'}
            </Text>
            <NairaAmount amount={created.invoice.amountNgn} size="xl" color={palette.ink} align="center" />
            <Text style={[TABULAR_NUMS, { fontSize: 14, fontWeight: '700', color: palette.accent }]}>
              {created.invoice.tokenAmount} {created.invoice.tokenSymbol} · {created.invoice.cluster}
            </Text>
          </View>

          <View
            style={{
              backgroundColor: '#FFFFFF',
              padding: 16,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: '#E4E7E3',
            }}
          >
            <QRCode value={created.qrPayload} size={205} color="#0C120E" backgroundColor="#FFFFFF" />
          </View>

          <Text selectable style={{ fontFamily: 'monospace', fontSize: 11, color: palette.muted }}>
            Ref: {created.invoice.id}
          </Text>

          <View style={{ width: '100%', gap: 10 }}>
            <Pressable
              onPress={() => void Share.share({ message: shareMsg })}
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
              <Ionicons name="share-social-outline" size={17} color="#FFFFFF" />
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>
                Share via WhatsApp / Link
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setCreated(null)}
              style={{
                backgroundColor: palette.subtle,
                borderRadius: 14,
                paddingVertical: 12,
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: '600', color: palette.ink }}>
                Create Another Split / Request
              </Text>
            </Pressable>
          </View>
        </View>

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
      <ReturnBackHeader from={from} title="Request & Split ₦" />
      {/* Total Bill Input Card */}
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
            {splitCount > 1 ? 'Total Bill (NGN)' : 'Request Amount (NGN)'}
          </Text>
          <View style={{ flexDirection: 'row', backgroundColor: palette.subtle, borderRadius: 999, padding: 3 }}>
            {availableTokens.map((sym) => (
              <Pressable
                key={sym}
                onPress={() => {
                  setSelectedSymbol(sym)
                }}
                style={{
                  paddingHorizontal: 11,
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
          <Text style={{ fontSize: 22, fontWeight: '700', color: palette.accent, marginRight: 6 }}>₦</Text>
          <TextInput
            value={totalNgnStr}
            onChangeText={setTotalNgnStr}
            keyboardType="numeric"
            placeholder="24000"
            placeholderTextColor={palette.muted}
            style={[TABULAR_NUMS, { flex: 1, fontSize: 24, fontWeight: '700', color: palette.ink }]}
          />
        </View>

        <View style={{ flexDirection: 'row', gap: 7 }}>
          {QUICK_TOTALS.map((amt) => (
            <Pressable
              key={amt}
              onPress={() => {
                setTotalNgnStr(String(amt))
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
      </View>

      {/* Split Between Friends Stepper Card */}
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
          <View>
            <Text style={{ fontSize: 14, fontWeight: '700', color: palette.ink }}>Split Between</Text>
            <Text style={{ fontSize: 11, color: palette.muted, marginTop: 1 }}>
              {splitCount === 1 ? 'Single payment request' : `Divided equally across ${splitCount} people`}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Pressable
              onPress={() => {
                setSplitCount((c) => Math.max(1, c - 1))
              }}
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: palette.subtle,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="remove" size={18} color={palette.ink} />
            </Pressable>
            <Text style={[TABULAR_NUMS, { fontSize: 18, fontWeight: '800', color: palette.ink, minWidth: 24, textAlign: 'center' }]}>
              {splitCount}
            </Text>
            <Pressable
              onPress={() => {
                setSplitCount((c) => Math.min(12, c + 1))
              }}
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: palette.accentSoft,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="add" size={18} color={palette.accent} />
            </Pressable>
          </View>
        </View>

        <View
          style={{
            backgroundColor: palette.canvas,
            borderRadius: 14,
            padding: 14,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          <View>
            <Text style={{ fontSize: 11, fontWeight: '600', color: palette.muted }}>
              {splitCount > 1 ? 'Each Person Pays' : 'Request Total'}
            </Text>
            <Text style={[TABULAR_NUMS, { fontSize: 12, fontWeight: '600', color: palette.accent, marginTop: 2 }]}>
              {perPersonTokenQty > 0
                ? `≈ ${perPersonTokenQty.toFixed(effectiveSymbol === 'USDC' ? 2 : 5)} ${effectiveSymbol}`
                : 'Fetching CoinGecko rate...'}
            </Text>
          </View>
          <NairaAmount amount={perPersonNgn} size="lg" color={palette.ink} align="right" />
        </View>

        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="What's it for? (e.g. Group dinner, Bolt ride, Aso-ebi)"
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

      <Pressable
        disabled={createInvoice.isPending || perPersonNgn <= 0}
        onPress={() => void handleCreateRequest()}
        style={{
          backgroundColor: perPersonNgn > 0 ? palette.accent : palette.hairline,
          borderRadius: 16,
          paddingVertical: 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        {createInvoice.isPending ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Ionicons name="qr-code-outline" size={18} color="#FFFFFF" />
        )}
        <Text style={[TABULAR_NUMS, { fontSize: 15, fontWeight: '700', color: '#FFFFFF' }]}>
          {createInvoice.isPending
            ? 'Generating Request...'
            : splitCount > 1
              ? `Generate ${formatNgn(perPersonNgn)} Split Link`
              : `Request ${formatNgn(perPersonNgn)}`}
        </Text>
      </Pressable>

      <CoinGeckoAttribution observedAt={ratesQuery.data?.observedAt} />
    </ScrollView>
  )
}
