import { SafeAreaView } from 'react-native-safe-area-context'
import { OwodaPayScreen } from '@/features/owoda/owoda-pay-screen'

export default function PayTab() {
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-neutral-50 dark:bg-[#060A08]">
      <OwodaPayScreen />
    </SafeAreaView>
  )
}
