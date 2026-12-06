import { SafeAreaView } from 'react-native-safe-area-context'
import { OwodaMarketsScreen } from '@/features/owoda/owoda-markets-screen'

export default function MarketsTab() {
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-neutral-50 dark:bg-[#060A08]">
      <OwodaMarketsScreen />
    </SafeAreaView>
  )
}
