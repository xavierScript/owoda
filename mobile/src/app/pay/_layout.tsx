import { Stack } from 'expo-router/stack'
import { useTheme } from '@/features/shell/data-access/use-theme'

export default function PayLayout() {
  const { navigationHeaderOptions } = useTheme()

  return (
    <Stack
      screenOptions={{
        gestureEnabled: true,
        ...navigationHeaderOptions,
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="send" options={{ title: 'Send in ₦' }} />
      <Stack.Screen name="request" options={{ title: 'Request & Split ₦' }} />
      <Stack.Screen name="invoice/[id]" options={{ title: 'Owoda Checkout' }} />
      <Stack.Screen name="token/[mint]" options={{ title: 'Token Intelligence' }} />
    </Stack>
  )
}
