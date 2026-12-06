import { SafeAreaView } from 'react-native-safe-area-context'
import { OwodaMarketsScreen } from '@/features/owoda/owoda-markets-screen'
import { useTheme } from '@/features/shell/data-access/use-theme'

export default function MarketsTab() {
  const { backgroundColor } = useTheme()
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor }}>
      <OwodaMarketsScreen />
    </SafeAreaView>
  )
}
