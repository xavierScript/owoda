import { SafeAreaView } from 'react-native-safe-area-context'
import { OwodaPayScreen } from '@/features/owoda/owoda-pay-screen'
import { useTheme } from '@/features/shell/data-access/use-theme'

export default function PayTab() {
  const { backgroundColor } = useTheme()
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor }}>
      <OwodaPayScreen />
    </SafeAreaView>
  )
}
