import { SafeAreaView } from 'react-native-safe-area-context'
import { OwodaHomeScreen } from '@/features/owoda/owoda-home-screen'

export default function HomeTab() {
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-neutral-50 dark:bg-[#060A08]">
      <OwodaHomeScreen />
    </SafeAreaView>
  )
}
