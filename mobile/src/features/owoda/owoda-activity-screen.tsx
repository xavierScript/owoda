import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import * as Haptics from 'expo-haptics'
import { useState } from 'react'
import { Pressable, RefreshControl, ScrollView, Share, Text, View } from 'react-native'

import { useTheme } from '@/features/shell/data-access/use-theme'
import { ellipsify } from '@/features/wallet/util/ellipsify'
import {
  toggleHideBalances,
  useDemoMainnetPreview,
  useHideBalances,
} from './data-access/owoda-store'
import { useWalletActivity } from './data-access/use-owoda-queries'
import { CoinGeckoAttribution } from './ui/coingecko-attribution'
import { NairaAmount } from './ui/naira-amount'
import { OWODA_COLORS, PRESS_FEEDBACK, TABULAR_NUMS } from './ui/owoda-tokens'
import { SkeletonListRows } from './ui/skeleton'
import { formatNgn } from './util/format-ngn'

const FILTER_OPTIONS: { id: 'all' | 'in' | 'out'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'in', label: 'Incoming' },
  { id: 'out', label: 'Outgoing' },
]

export function OwodaActivityScreen() {
  const { account } = useMobileWallet()
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const demoPreview = useDemoMainnetPreview()
  const hideBalances = useHideBalances()

  const [filter, setFilter] = useState<'all' | 'in' | 'out'>('all')

  const address = account?.address?.toString()
  const activityQuery = useWalletActivity(address, demoPreview)

  const allEntries = activityQuery.data?.entries ?? []
  const filteredEntries =
    filter === 'all' ? allEntries : allEntries.filter((item) => item.direction === filter)

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.canvas }}
      contentContainerStyle={{ padding: 18, gap: 16, paddingBottom: 36 }}
      refreshControl={
        <RefreshControl
          refreshing={activityQuery.isRefetching}
          onRefresh={() => void activityQuery.refetch()}
          tintColor={palette.accent}
        />
      }
    >
      {/* Filter Pills + Privacy Toggle */}
      {address ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <View style={{ flexDirection: 'row', gap: 7 }}>
            {FILTER_OPTIONS.map((opt) => {
              const active = filter === opt.id
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => {
                    void Haptics.selectionAsync()
                    setFilter(opt.id)
                  }}
                  style={({ pressed }) => [
                    {
                      backgroundColor: active ? palette.ink : palette.surface,
                      borderWidth: active ? 0 : 1,
                      borderColor: palette.hairline,
                      paddingHorizontal: 13,
                      paddingVertical: 7,
                      borderRadius: 999,
                    },
                    pressed && PRESS_FEEDBACK,
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '600',
                      color: active ? palette.surface : palette.muted,
                    }}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              )
            })}
          </View>

          <Pressable
            hitSlop={10}
            onPress={() => {
              void Haptics.selectionAsync()
              toggleHideBalances()
            }}
            style={({ pressed }) => [
              {
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: palette.surface,
                borderWidth: 1,
                borderColor: palette.hairline,
                alignItems: 'center',
                justifyContent: 'center',
              },
              pressed && PRESS_FEEDBACK,
            ]}
          >
            <Ionicons
              name={hideBalances ? 'eye-off-outline' : 'eye-outline'}
              size={16}
              color={palette.muted}
            />
          </Pressable>
        </View>
      ) : null}

      {!address ? (
        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 18,
            padding: 18,
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          <Text style={{ fontSize: 13, color: palette.muted }}>
            Connect your Solana wallet to see your unified Naira activity feed.
          </Text>
        </View>
      ) : activityQuery.isLoading ? (
        <SkeletonListRows count={6} />
      ) : filteredEntries.length === 0 ? (
        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 18,
            padding: 20,
            borderWidth: 1,
            borderColor: palette.hairline,
            gap: 6,
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: '700', color: palette.ink }}>
            {filter === 'all' ? 'No activity recorded yet' : `No ${filter === 'in' ? 'incoming' : 'outgoing'} transactions`}
          </Text>
          <Text style={{ fontSize: 12, color: palette.muted, lineHeight: 18 }}>
            Your Owoda POS receipts, direct ₦ transfers, and CoinGecko Solana wallet transfers will appear here.
          </Text>
        </View>
      ) : (
        <View
          style={{
            backgroundColor: palette.surface,
            borderRadius: 18,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: palette.hairline,
          }}
        >
          {filteredEntries.map((item, idx, arr) => {
            const isIn = item.direction === 'in'
            return (
              <Pressable
                key={item.id}
                onPress={() => {
                  if (!item.signature) return
                  void Share.share({
                    message: `Owoda Activity\n${item.title}\nAmount: ${formatNgn(item.amountNgn)} (${item.tokenAmount} ${item.tokenSymbol})\nCluster: ${item.cluster}\nTx: ${item.signature}`,
                  })
                }}
                style={({ pressed }) => [
                  {
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingHorizontal: 16,
                    paddingVertical: 14,
                    borderBottomWidth: idx === arr.length - 1 ? 0 : 1,
                    borderBottomColor: palette.hairline,
                    backgroundColor: pressed ? palette.subtle : 'transparent',
                  },
                ]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, flex: 1, paddingRight: 8 }}>
                  <View
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 17,
                      backgroundColor: isIn ? palette.accentSoft : palette.subtle,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ionicons
                      name={isIn ? 'arrow-down' : 'arrow-up'}
                      size={16}
                      color={isIn ? palette.positive : palette.ink}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={{ fontSize: 11, color: palette.muted, marginTop: 1 }} numberOfLines={1}>
                      {item.subtitle} · {item.signature ? ellipsify(item.signature, 4) : item.cluster}
                    </Text>
                  </View>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                  <NairaAmount
                    amount={isIn ? item.amountNgn : -item.amountNgn}
                    size="sm"
                    signed
                    masked={hideBalances}
                    color={isIn ? palette.positive : palette.ink}
                    align="right"
                  />
                  <Text style={[TABULAR_NUMS, { fontSize: 11, color: palette.muted, marginTop: 1 }]}>
                    {hideBalances ? `•••• ${item.tokenSymbol}` : `${item.tokenAmount} ${item.tokenSymbol}`}
                  </Text>
                </View>
              </Pressable>
            )
          })}
        </View>
      )}

      <CoinGeckoAttribution observedAt={activityQuery.data?.observedAt} />
    </ScrollView>
  )
}
