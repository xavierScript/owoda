import '../global.css'

import Ionicons from '@expo/vector-icons/Ionicons'
import { Tabs } from 'expo-router/js-tabs'
import { AppProviders } from '@/features/core/data-access/app-providers'
import { useOwodaMode } from '@/features/owoda/data-access/owoda-store'
import { useTheme } from '@/features/shell/data-access/use-theme'

export default function Layout() {
  return (
    <AppProviders>
      <AppTabs />
    </AppProviders>
  )
}

function AppTabs() {
  const { backgroundColor, isDark, mutedColor, tintColor } = useTheme()
  const mode = useOwodaMode()

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor },
        tabBarActiveTintColor: tintColor,
        tabBarHideOnKeyboard: true,
        tabBarInactiveTintColor: mutedColor,
        tabBarStyle: {
          backgroundColor,
          borderTopColor: isDark ? '#1F2937' : '#E5E7EB',
        },
      }}
    >
      <Tabs.Screen
        name="(wallet)"
        options={{
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons color={color as string} name={focused ? 'home' : 'home-outline'} size={size} />
          ),
          title: mode === 'MERCHANT' ? 'Overview' : 'Home',
        }}
      />
      <Tabs.Screen
        name="pay"
        options={{
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons
              color={color as string}
              name={focused ? (mode === 'MERCHANT' ? 'qr-code' : 'scan') : mode === 'MERCHANT' ? 'qr-code-outline' : 'scan-outline'}
              size={size}
            />
          ),
          title: mode === 'MERCHANT' ? 'Charge' : 'Pay',
        }}
      />
      <Tabs.Screen
        name="markets"
        options={{
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons color={color as string} name={focused ? 'pulse' : 'pulse-outline'} size={size} />
          ),
          title: 'Markets',
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons color={color as string} name={focused ? 'person-circle' : 'person-circle-outline'} size={size} />
          ),
          title: 'Profile',
        }}
      />
    </Tabs>
  )
}
