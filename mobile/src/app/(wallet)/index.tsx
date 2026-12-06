import { SafeAreaView } from 'react-native-safe-area-context'
import { OwodaHomeScreen } from '@/features/owoda/owoda-home-screen'
import { useTheme } from '@/features/shell/data-access/use-theme'

export default function HomeTab() {
  const { backgroundColor } = useTheme()
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor }}>
      <OwodaHomeScreen />
    </SafeAreaView>
  )
}
