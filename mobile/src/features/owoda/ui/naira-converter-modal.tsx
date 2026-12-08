import Ionicons from '@expo/vector-icons/Ionicons'
import * as Haptics from 'expo-haptics'
import { useState } from 'react'
import { KeyboardAvoidingView, Modal, Platform, Pressable, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { useCoreMarketRates, useRwaMarkets } from '../data-access/use-owoda-queries'
import { formatNgn, formatTokenQty } from '../util/format-ngn'
import { CoinGeckoAttribution } from './coingecko-attribution'
import { OWODA_COLORS, PRESS_FEEDBACK, TABULAR_NUMS } from './owoda-tokens'
import { TokenAvatar } from './token-avatar'

const PRESET_NAIRA = [5000, 25000, 100000, 500000]

export function NairaConverterModal({
  visible,
  onClose,
}: {
  visible: boolean
  onClose: () => void
}) {
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light
  const insets = useSafeAreaInsets()
  const [ngnInput, setNgnInput] = useState('50000')

  const ratesQuery = useCoreMarketRates()
  const rwasQuery = useRwaMarkets('commodity')

  const amountNgn = Number(ngnInput.replace(/,/g, '')) || 0
  const goldRwa = (rwasQuery.data?.items ?? []).find(
    (r) => r.symbol === 'XAU' || r.name.toLowerCase().includes('gold'),
  )

  const rows = [
    ...(ratesQuery.data?.tokens.slice(0, 4) ?? []).map((t) => ({
      key: t.symbol,
      symbol: t.symbol,
      name: t.name,
      logoUrl: t.logoUrl,
      qty: t.priceNgn > 0 ? amountNgn / t.priceNgn : 0,
      unitPriceNgn: t.priceNgn,
    })),
    ...(goldRwa
      ? [
          {
            key: goldRwa.id,
            symbol: goldRwa.symbol || 'GOLD',
            name: goldRwa.name,
            logoUrl: goldRwa.logoUrl,
            qty: goldRwa.priceNgn > 0 ? amountNgn / goldRwa.priceNgn : 0,
            unitPriceNgn: goldRwa.priceNgn,
          },
        ]
      : []),
  ]

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' }}
      >
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View
          style={{
            backgroundColor: palette.surface,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingHorizontal: 20,
            paddingTop: 12,
            paddingBottom: Math.max(20, insets.bottom + 8),
            gap: 16,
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
            <Text style={{ fontSize: 17, fontWeight: '800', color: palette.ink }}>
              Quick ₦ Converter
            </Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color={palette.muted} />
            </Pressable>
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
            <Text style={{ fontSize: 20, fontWeight: '700', color: palette.accent, marginRight: 6 }}>
              ₦
            </Text>
            <TextInput
              value={ngnInput}
              onChangeText={setNgnInput}
              keyboardType="numeric"
              placeholder="50000"
              placeholderTextColor={palette.muted}
              style={[
                TABULAR_NUMS,
                { flex: 1, fontSize: 22, fontWeight: '700', color: palette.ink },
              ]}
            />
          </View>

          <View style={{ flexDirection: 'row', gap: 7 }}>
            {PRESET_NAIRA.map((amt) => (
              <Pressable
                key={amt}
                onPress={() => {
                  void Haptics.selectionAsync()
                  setNgnInput(String(amt))
                }}
                style={({ pressed }) => [
                  {
                    flex: 1,
                    backgroundColor: palette.subtle,
                    paddingVertical: 7,
                    borderRadius: 999,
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

          <View
            style={{
              borderRadius: 16,
              borderWidth: 1,
              borderColor: palette.hairline,
              overflow: 'hidden',
            }}
          >
            {rows.map((row, idx, arr) => (
              <View
                key={row.key}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingHorizontal: 14,
                  paddingVertical: 11,
                  borderBottomWidth: idx === arr.length - 1 ? 0 : 1,
                  borderBottomColor: palette.hairline,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <TokenAvatar symbol={row.symbol} logoUrl={row.logoUrl} size={30} />
                  <View>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: palette.ink }}>
                      {row.symbol}
                    </Text>
                    <Text style={[TABULAR_NUMS, { fontSize: 11, color: palette.muted }]}>
                      1 = {formatNgn(row.unitPriceNgn)}
                    </Text>
                  </View>
                </View>
                <Text style={[TABULAR_NUMS, { fontSize: 14, fontWeight: '700', color: palette.accent }]}>
                  {formatTokenQty(row.qty, 5)} {row.symbol}
                </Text>
              </View>
            ))}
          </View>

          <CoinGeckoAttribution observedAt={ratesQuery.data?.observedAt} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
