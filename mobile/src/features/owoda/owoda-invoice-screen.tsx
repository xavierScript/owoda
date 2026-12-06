import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Haptics from 'expo-haptics'
import { useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Alert, Pressable, ScrollView, Share, Text, View } from 'react-native'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import { formatError } from '@/features/wallet/util/format-error'
import { clusterIdToMode, useInvoiceDetail, useVerifyInvoice } from './data-access/use-owoda-queries'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { SafetyVerdictCard } from './ui/safety-verdict-card'
import { executeInvoicePayment } from './util/execute-invoice-payment'
import { formatNgn, formatPct } from './util/format-ngn'
import { triggerLocalNotification } from './util/register-push-notifications'

export function OwodaInvoiceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { account, connect, getTransactionSigner } = useMobileWallet()
  const { client, cluster } = useAppCluster()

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
      Alert.alert(
        'Cluster Mismatch',
        `This invoice is on Solana ${invoice.cluster}, but your app is set to ${activeCluster}. Switch cluster in Profile → Network.`,
      )
      return
    }

    setPaying(true)
    setTxStage('Opening Mobile Wallet Adapter for signing...')
    try {
      const signature = await executeInvoicePayment({
        account,
        client,
        getTransactionSigner,
        invoice,
      })

      setTxStage('Verifying transaction on Solana & recording Naira receipt...')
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
    } catch (err) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
      Alert.alert('Payment failed', formatError(err))
    } finally {
      setPaying(false)
      setTxStage(null)
    }
  }

  if (detailQuery.isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-neutral-50 dark:bg-[#060A08]">
        <ActivityIndicator size="large" color="#059669" />
        <Text className="mt-3 text-xs text-neutral-500">Fetching invoice &amp; CoinGecko safety check...</Text>
      </View>
    )
  }

  if (!invoice || !data) {
    return (
      <View className="flex-1 items-center justify-center bg-neutral-50 px-6 dark:bg-[#060A08]">
        <Ionicons name="alert-circle-outline" size={40} color="#EF4444" />
        <Text className="mt-2 text-base font-bold text-neutral-900 dark:text-white">
          Invoice not found
        </Text>
        <Text className="mt-1 text-center text-xs text-neutral-500">
          {detailQuery.error instanceof Error ? detailQuery.error.message : 'Check the QR code or Invoice ID.'}
        </Text>
      </View>
    )
  }

  const isPaid = invoice.status === 'PAID'
  const isExpired = invoice.status === 'EXPIRED'

  return (
    <ScrollView
      className="flex-1 bg-neutral-50 dark:bg-[#060A08]"
      contentContainerClassName="gap-4 px-4 pb-10 pt-4"
    >
      {/* Invoice Summary Card */}
      <View className="gap-3 rounded-3xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <Text className="text-base font-bold text-neutral-900 dark:text-white">
              {invoice.merchantName}
            </Text>
            {data.merchantProfile?.sgtVerified ? (
              <View className="flex-row items-center gap-0.5 rounded-full bg-emerald-600 px-2 py-0.5">
                <Ionicons name="shield-checkmark" size={10} color="#FFF" />
                <Text className="text-[10px] font-bold text-white">Seeker Merchant</Text>
              </View>
            ) : null}
          </View>
          <View
            className={`rounded-full px-2.5 py-1 ${
              isPaid ? 'bg-emerald-600' : isExpired ? 'bg-red-600' : 'bg-amber-500/20'
            }`}
          >
            <Text
              className={`text-[10px] font-bold ${
                isPaid || isExpired ? 'text-white' : 'text-amber-700 dark:text-amber-300'
              }`}
            >
              {invoice.status}
            </Text>
          </View>
        </View>

        <View className="items-center rounded-2xl bg-neutral-50 py-5 dark:bg-neutral-800/70">
          <Text className="text-xs text-neutral-500">Invoice Total</Text>
          <Text className="mt-1 text-4xl font-extrabold text-neutral-900 dark:text-white">
            {formatNgn(invoice.amountNgn)}
          </Text>
          <Text className="mt-1 text-base font-bold text-emerald-700 dark:text-emerald-400">
            {invoice.tokenAmount} {invoice.tokenSymbol}
          </Text>
          <Text className="mt-1 text-[11px] text-neutral-500">
            Live Value: {formatNgn(data.liveNgnEquivalent)} ({formatPct(data.quoteDriftPct)} vs quote)
          </Text>
        </View>

        <View className="gap-2 pt-1">
          <DetailRow
            label="Recipient"
            value={
              data.merchantProfile?.skrDomain
                ? `${data.merchantProfile.skrDomain} (${ellipsify(invoice.merchantAddress, 4)})`
                : ellipsify(invoice.merchantAddress, 6)
            }
          />
          <DetailRow label="Network" value={`Solana ${invoice.cluster.toUpperCase()}`} />
          <DetailRow label="Quote Rate" value={`1 ${invoice.tokenSymbol} = ${formatNgn(invoice.quotePriceNgn)}`} />
          {invoice.memo ? <DetailRow label="Note" value={invoice.memo} /> : null}
        </View>
      </View>

      {/* CoinGecko Pre-Pay Safety Check */}
      {data.tokenSafety ? <SafetyVerdictCard safety={data.tokenSafety} /> : null}

      {/* Paid Receipt OR MWA Payment Action */}
      {isPaid && invoice.payment ? (
        <View className="gap-3 rounded-3xl border border-emerald-300 bg-emerald-50 p-5 dark:border-emerald-800 dark:bg-emerald-950/50">
          <View className="flex-row items-center gap-2">
            <Ionicons name="checkmark-circle" size={24} color="#059669" />
            <Text className="text-base font-extrabold text-emerald-900 dark:text-emerald-200">
              Verified Solana Receipt
            </Text>
          </View>
          <DetailRow label="Receipt NGN Value" value={formatNgn(invoice.payment.amountNgnAtReceipt)} />
          <DetailRow label="Payer" value={ellipsify(invoice.payment.payerAddress, 6)} />
          <DetailRow label="Signature" value={ellipsify(invoice.payment.signature, 8)} />
          <Pressable
            onPress={() =>
              void Share.share({
                message: `Owoda Verified Payment Receipt\nMerchant: ${invoice.merchantName}\nAmount: ${formatNgn(invoice.payment!.amountNgnAtReceipt)} (${invoice.tokenAmount} ${invoice.tokenSymbol})\nCluster: Solana ${invoice.cluster}\nSignature: ${invoice.payment!.signature}`,
              })
            }
            className="mt-1 flex-row items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5"
          >
            <Ionicons name="share-outline" size={18} color="#FFFFFF" />
            <Text className="text-sm font-bold text-white">Share Receipt</Text>
          </Pressable>
        </View>
      ) : isExpired ? (
        <View className="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/40">
          <Text className="text-center text-xs font-bold text-red-700 dark:text-red-300">
            This invoice has expired. Ask the merchant to generate a new QR code.
          </Text>
        </View>
      ) : !account ? (
        <WalletUiConnectButton connect={connect} size="lg">
          Connect Wallet to Pay
        </WalletUiConnectButton>
      ) : (
        <View className="gap-2">
          <Pressable
            disabled={paying}
            onPress={() => void handlePayWithWallet()}
            className="flex-row items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-4"
          >
            {paying ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Ionicons name="shield-checkmark" size={20} color="#FFFFFF" />
            )}
            <Text className="text-base font-extrabold text-white">
              {paying ? 'Processing...' : `Approve & Pay ${formatNgn(invoice.amountNgn)}`}
            </Text>
          </Pressable>
          {txStage ? (
            <Text className="text-center text-xs text-emerald-700 dark:text-emerald-300">{txStage}</Text>
          ) : null}
        </View>
      )}

      <CoinGeckoAttribution />
    </ScrollView>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between">
      <Text className="text-xs text-neutral-500">{label}</Text>
      <Text className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">{value}</Text>
    </View>
  )
}
