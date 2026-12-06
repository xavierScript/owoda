import Ionicons from '@expo/vector-icons/Ionicons'
import * as Linking from 'expo-linking'
import { Pressable, Text, View } from 'react-native'

export function CoinGeckoAttribution({ observedAt }: { observedAt?: string }) {
  const timeLabel = observedAt
    ? new Date(observedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null

  return (
    <Pressable
      onPress={() => void Linking.openURL('https://www.coingecko.com')}
      className="flex-row items-center justify-between rounded-xl border border-neutral-200 bg-neutral-100/80 px-3 py-2 dark:border-neutral-800 dark:bg-neutral-900/70"
    >
      <View className="flex-row items-center gap-2">
        <View className="h-5 w-5 items-center justify-center rounded-full bg-emerald-600">
          <Ionicons name="analytics" size={12} color="#FFFFFF" />
        </View>
        <Text className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
          Market &amp; Security Data by <Text className="font-bold text-emerald-700 dark:text-emerald-400">CoinGecko</Text>
        </Text>
      </View>
      <View className="flex-row items-center gap-1">
        {timeLabel ? (
          <Text className="text-[11px] text-neutral-500 dark:text-neutral-400">{timeLabel}</Text>
        ) : null}
        <Ionicons name="open-outline" size={12} color="#6B7280" />
      </View>
    </Pressable>
  )
}
