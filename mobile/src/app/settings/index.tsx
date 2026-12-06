import { SafeAreaView } from 'react-native-safe-area-context'
import { OwodaProfileScreen } from '@/features/owoda/owoda-profile-screen'
import { useTheme } from '@/features/shell/data-access/use-theme'

export default function ProfileTab() {
  const { backgroundColor } = useTheme()
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor }}>
      <OwodaProfileScreen />
    </SafeAreaView>
  )
}
