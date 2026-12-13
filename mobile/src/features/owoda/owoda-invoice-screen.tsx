import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Haptics from 'expo-haptics'
import { router, Stack, useLocalSearchParams } from 'expo-router'
import { useToast } from 'heroui-native/toast'
import { useEffect, useState } from 'react'
import { ActivityIndicator, BackHandler, Pressable, ScrollView, Share, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { formatError } from '@/features/wallet/util/format-error'
import { clusterIdToMode, useInvoiceDetail, useVerifyInvoice } from './data-access/use-owoda-queries'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { NairaAmount } from './ui/naira-amount'
import { OWODA_COLORS, PRESS_FEEDBACK, TABULAR_NUMS } from './ui/owoda-tokens'
import { SafetyVerdictCard } from './ui/safety-verdict-card'
import { SkeletonBox } from './ui/skeleton'
import { executeInvoicePayment } from './util/execute-invoice-payment'
import { formatNgn, formatPct } from './util/format-ngn'
import { triggerLocalNotification } from './util/register-push-notifications'

export function OwodaInvoiceScreen() {
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>()
  const { account, connect, getTransactionSigner } = useMobileWallet()
  const { client, cluster } = useAppCluster()
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const insets = useSafeAreaInsets()
  const { toast } = useToast()

  const cameFromOverview = from === 'overview'

  useEffect(() => {
    if (!cameFromOverview) return
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      router.navigate('/')
      return true
    })
    return () => sub.remove()
  }, [cameFromOverview])

  const customHeader = cameFromOverview ? (
    <Stack.Screen
      options={{
        title: 'Owoda Checkout',
        headerLeft: () => (
          <Pressable
            hitSlop={10}
            onPress={() => router.navigate('/')}
            style={{ paddingRight: 16, paddingVertical: 4 }}
          >
            <Ionicons name="arrow-back" size={22} color={palette.ink} />
          </Pressable>
        ),
      }}
    />
  ) : null

  const [paying, setPaying] = useState(false)
  const [txStage, setTxStage] = useState<string | null>(null)

  const detailQuery = useInvoiceDetail(id, true)
  const verifyInvoice = useVerifyInvoice()

  const data = detailQuery.data
  const invoice = data?.invoice
  const activeCluster = clusterIdToMode(cluster.id)

  async function handlePayWithWallet() {
    if (!account || !invoice) return

    if (invoice.cluster !== activeCluster) {
      toast.show({
        label: 'Switch Solana Cluster',
        description: `This invoice is on ${invoice.cluster}, while your wallet is set to ${activeCluster}. Switch in Profile → Solana Cluster.`,
        variant: 'warning',
        placement: 'bottom',
      })
      return
    }

    setPaying(true)
    setTxStage('Awaiting wallet signature...')
    try {
      const signature = await executeInvoicePayment({
        account,
        client,
        getTransactionSigner,
        invoice,
        platformFee: data?.platformFee,
      })

      setTxStage('Verifying receipt on Solana...')
      await verifyInvoice.mutateAsync({
        id: invoice.id,
        signature,
        payerAddress: account.address.toString(),
      })

      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      void triggerLocalNotification(
        `Paid ${invoice.merchantName}`,
        `${formatNgn(invoice.amountNgn)} (${invoice.tokenAmount} ${invoice.tokenSymbol}) verified on Solana.`,
      )
      toast.show({
        label: 'Payment Verified',
        description: `${formatNgn(invoice.amountNgn)} confirmed on Solana.`,
        variant: 'success',
        placement: 'bottom',
      })
    } catch (err) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
      toast.show({
        label: 'Payment could not complete',
        description: formatError(err),
        variant: 'danger',
        placement: 'bottom',
      })
    } finally {
      setPaying(false)
      setTxStage(null)
    }
  }

  if (detailQuery.isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: palette.canvas, padding: 18, gap: 16 }}>
        {customHeader}
        <SkeletonBox width="100%" height={200} radius={20} />
        <SkeletonBox width="100%" height={64} radius={16} />
        <SkeletonBox width="100%" height={54} radius={16} />
      </View>
    )
  }

  if (!invoice || !data) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: palette.canvas,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 28,
          gap: 10,
        }}
      >
        {customHeader}
        <Ionicons name="receipt-outline" size={38} color={palette.muted} />
        <Text style={{ fontSize: 17, fontWeight: '700', color: palette.ink }}>
          Invoice not found
        </Text>
        <Text style={{ fontSize: 13, color: palette.muted, textAlign: 'center' }}>
          {detailQuery.error instanceof Error ? detailQuery.error.message : 'Check the QR code or Invoice ID.'}
        </Text>
      </View>
    )
  }

  const isPaid = invoice.status === 'PAID'
  const isExpired = invoice.status === 'EXPIRED'

  return (
    <View style={{ flex: 1, backgroundColor: palette.canvas }}>
      {customHeader}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 18, gap: 16, paddingBottom: 120 }}
      >
        {/* Merchant Identity & Amount Instrument */}
        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 22,
            padding: 20,
            gap: 16,
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ fontSize: 16, fontWeight: '700', color: palette.ink }} numberOfLines={1}>
                  {invoice.merchantName}
                </Text>
                {data.merchantProfile?.sgtVerified ? (
                  <Ionicons name="shield-checkmark" size={15} color={palette.accent} />
                ) : null}
              </View>
              <Text style={{ fontSize: 12, color: palette.muted, marginTop: 2 }}>
                {data.merchantProfile?.skrDomain
                  ? `${data.merchantProfile.skrDomain} · ${ellipsify(invoice.merchantAddress, 4)}`
                  : ellipsify(invoice.merchantAddress, 6)}
              </Text>
            </View>

            <View
              style={{
                backgroundColor: isPaid
                  ? palette.accentSoft
                  : isExpired
                    ? palette.dangerSoft
                    : palette.subtle,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 999,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '700',
                  color: isPaid ? palette.positive : isExpired ? palette.danger : palette.ink,
                }}
              >
                {isPaid ? 'Paid' : isExpired ? 'Expired' : 'Due Now'}
              </Text>
            </View>
          </View>

          <View style={{ paddingVertical: 8, alignItems: 'center', gap: 4 }}>
            <NairaAmount amount={invoice.amountNgn} size="hero" color={palette.ink} align="center" />
            <Text style={[TABULAR_NUMS, { fontSize: 15, fontWeight: '700', color: palette.accent }]}>
              {invoice.tokenAmount} {invoice.tokenSymbol}
            </Text>
            <Text style={[TABULAR_NUMS, { fontSize: 11, color: palette.muted }]}>
              Live value {formatNgn(data.liveNgnEquivalent)} ({formatPct(data.quoteDriftPct)} vs quote)
            </Text>
          </View>

          <View style={{ borderTopWidth: 1, borderTopColor: palette.hairline, paddingTop: 12, gap: 9 }}>
            <DetailRow label="Network" value={`Solana ${invoice.cluster}`} palette={palette} />
            <DetailRow
              label="Quote Rate"
              value={`1 ${invoice.tokenSymbol} = ${formatNgn(invoice.quotePriceNgn)}`}
              palette={palette}
            />
            {data.platformFee ? (
              <>
                <DetailRow
                  label={
                    data.platformFee.waivedReason
                      ? 'Owoda POS Fee'
                      : `Owoda POS Fee (${(data.platformFee.bps / 100).toFixed(2)}%, cap ₦${data.platformFee.capNgn})`
                  }
                  value={
                    data.platformFee.waivedReason
                      ? '₦0 · Seeker SGT'
                      : data.platformFee.feeNgn > 0
                        ? formatNgn(data.platformFee.feeNgn)
                        : '₦0'
                  }
                  accent={Boolean(data.platformFee.waivedReason)}
                  palette={palette}
                />
                {data.platformFee.feeNgn > 0 ? (
                  <DetailRow
                    label="Merchant Receives"
                    value={formatNgn(data.platformFee.merchantNetNgn)}
                    palette={palette}
                  />
                ) : null}
              </>
            ) : null}
            {invoice.memo ? <DetailRow label="Note" value={invoice.memo} palette={palette} /> : null}
          </View>
        </View>

        {/* Compact Expandable CoinGecko Pre-Signature Safety Strip */}
        {data.tokenSafety ? <SafetyVerdictCard safety={data.tokenSafety} compact /> : null}

        {/* Perforated-Style Verified Receipt Card when PAID */}
        {isPaid && invoice.payment ? (
          <View
            style={{
              backgroundColor: palette.surface,
              borderRadius: 22,
              padding: 20,
              gap: 14,
              borderWidth: 1.5,
              borderColor: palette.positive,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: palette.accentSoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name="checkmark" size={20} color={palette.positive} />
              </View>
              <View>
                <Text style={{ fontSize: 15, fontWeight: '800', color: palette.ink }}>
                  Verified Solana Receipt
                </Text>
                <Text style={{ fontSize: 11, color: palette.muted }}>
                  Confirmed on-chain · {new Date(invoice.payment.verifiedAt).toLocaleString()}
                </Text>
              </View>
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
              <DetailRow
                label="Receipt Naira Value"
                value={formatNgn(invoice.payment.amountNgnAtReceipt)}
                palette={palette}
              />
              <DetailRow
                label="Payer Wallet"
                value={ellipsify(invoice.payment.payerAddress, 6)}
                palette={palette}
              />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 12, color: palette.muted }}>Signature</Text>
                <Text selectable style={{ fontFamily: 'monospace', fontSize: 11, fontWeight: '600', color: palette.ink }}>
                  {ellipsify(invoice.payment.signature, 8)}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() =>
                void Share.share({
                  message: `Owoda Verified Payment Receipt\nMerchant: ${invoice.merchantName}\nAmount: ${formatNgn(invoice.payment!.amountNgnAtReceipt)} (${invoice.tokenAmount} ${invoice.tokenSymbol})\nCluster: Solana ${invoice.cluster}\nSignature: ${invoice.payment!.signature}`,
                })
              }
              style={({ pressed }) => [
                {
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
              <Ionicons name="share-outline" size={17} color="#FFFFFF" />
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>
                Share Receipt
              </Text>
            </Pressable>
          </View>
        ) : null}

        <CoinGeckoAttribution />
      </ScrollView>

      {/* Sticky Bottom Action Bar (Always Above the Fold for PENDING Invoices) */}
      {!isPaid ? (
        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: palette.surface,
            borderTopWidth: 1,
            borderTopColor: palette.hairline,
            paddingHorizontal: 18,
            paddingTop: 12,
            paddingBottom: Math.max(20, insets.bottom + 10),
            gap: 8,
          }}
        >
          {isExpired ? (
            <Text style={{ fontSize: 13, fontWeight: '600', color: palette.danger, textAlign: 'center', paddingVertical: 8 }}>
              This invoice expired. Ask {invoice.merchantName} for a fresh QR code.
            </Text>
          ) : !account ? (
            <WalletUiConnectButton connect={connect} size="lg">
              Connect Wallet to Pay
            </WalletUiConnectButton>
          ) : (
            <>
              <Text style={{ fontSize: 11, color: palette.muted, textAlign: 'center' }}>
                {txStage ?? `Solana ${invoice.cluster} · Non-custodial, approved in your wallet`}
              </Text>
              <Pressable
                disabled={paying}
                onPress={() => void handlePayWithWallet()}
                style={({ pressed }) => [
                  {
                    backgroundColor: palette.accent,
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
                {paying ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Ionicons name="shield-checkmark" size={18} color="#FFFFFF" />
                )}
                <Text style={[TABULAR_NUMS, { fontSize: 15, fontWeight: '700', color: '#FFFFFF' }]}>
                  {paying ? 'Processing...' : `Approve & Pay ${formatNgn(invoice.amountNgn)}`}
                </Text>
              </Pressable>
            </>
          )}
        </View>
      ) : null}
    </View>
  )
}

function DetailRow({
  label,
  value,
  accent = false,
  palette,
}: {
  label: string
  value: string
  accent?: boolean
  palette: (typeof OWODA_COLORS)['light'] | (typeof OWODA_COLORS)['dark']
}) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Text style={{ fontSize: 12, color: palette.muted }}>{label}</Text>
      <Text
        style={[
          TABULAR_NUMS,
          { fontSize: 12, fontWeight: accent ? '700' : '600', color: accent ? palette.positive : palette.ink },
        ]}
      >
        {value}
      </Text>
    </View>
  )
}
