import { SafeAreaView } from 'react-native-safe-area-context'
import { OwodaProfileScreen } from '@/features/owoda/owoda-profile-screen'

export default function ProfileTab() {
  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-neutral-50 dark:bg-[#060A08]">
      <OwodaProfileScreen />
    </SafeAreaView>
  )
}
