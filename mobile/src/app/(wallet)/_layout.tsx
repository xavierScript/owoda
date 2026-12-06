import { Stack } from 'expo-router/stack'
import { useTheme } from '@/features/shell/data-access/use-theme'

export default function WalletLayout() {
  const { navigationHeaderOptions } = useTheme()

  return (
    <Stack
      screenOptions={{
        gestureEnabled: true,
        ...navigationHeaderOptions,
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="activity" options={{ title: 'Activity' }} />
      <Stack.Screen name="save" options={{ title: 'Owoda Save' }} />
    </Stack>
  )
}
