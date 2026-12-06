import * as Haptics from 'expo-haptics'
import { Pressable, Text, View } from 'react-native'
import { setOwodaMode, useOwodaMode, type OwodaMode } from '../data-access/owoda-store'

export function ModeTogglePill({ onChange }: { onChange?: (mode: OwodaMode) => void }) {
  const mode = useOwodaMode()

  function select(next: OwodaMode) {
    if (next === mode) return
    void Haptics.selectionAsync()
    setOwodaMode(next)
    onChange?.(next)
  }

  return (
    <View className="flex-row rounded-full border border-neutral-200 bg-neutral-100 p-1 dark:border-neutral-800 dark:bg-neutral-900">
      <Pressable
        onPress={() => select('BUYER')}
        className={`rounded-full px-3.5 py-1.5 ${
          mode === 'BUYER' ? 'bg-emerald-600' : 'bg-transparent'
        }`}
      >
        <Text
          className={`text-xs font-semibold ${
            mode === 'BUYER' ? 'text-white' : 'text-neutral-600 dark:text-neutral-400'
          }`}
        >
          Buyer
        </Text>
      </Pressable>
      <Pressable
        onPress={() => select('MERCHANT')}
        className={`rounded-full px-3.5 py-1.5 ${
          mode === 'MERCHANT' ? 'bg-emerald-600' : 'bg-transparent'
        }`}
      >
        <Text
          className={`text-xs font-semibold ${
            mode === 'MERCHANT' ? 'text-white' : 'text-neutral-600 dark:text-neutral-400'
          }`}
        >
          Merchant
        </Text>
      </Pressable>
    </View>
  )
}
