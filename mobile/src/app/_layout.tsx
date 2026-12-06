import '../global.css'

import Ionicons from '@expo/vector-icons/Ionicons'
import { Tabs } from 'expo-router/js-tabs'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AppProviders } from '@/features/core/data-access/app-providers'
import { useHasCompletedOnboarding, useOwodaMode } from '@/features/owoda/data-access/owoda-store'
import { OwodaOnboardingScreen } from '@/features/owoda/owoda-onboarding-screen'
import { useTheme } from '@/features/shell/data-access/use-theme'

export default function Layout() {
  return (
    <AppProviders>
      <RootGate />
    </AppProviders>
  )
}

function RootGate() {
  const hasCompletedOnboarding = useHasCompletedOnboarding()

  if (!hasCompletedOnboarding) {
    return <OwodaOnboardingScreen />
  }

  return <AppTabs />
}

function AppTabs() {
  const { backgroundColor, hairlineColor, mutedColor, surfaceColor, tintColor } = useTheme()
  const mode = useOwodaMode()
  const insets = useSafeAreaInsets()
  const bottomPad = Math.max(8, insets.bottom)

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor },
        tabBarActiveTintColor: tintColor,
        tabBarHideOnKeyboard: true,
        tabBarInactiveTintColor: mutedColor,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        tabBarStyle: {
          backgroundColor: surfaceColor,
          borderTopColor: hairlineColor,
          borderTopWidth: 1,
          height: 58 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 6,
        },
      }}
    >
      <Tabs.Screen
        name="(wallet)"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons color={color as string} name={focused ? 'home' : 'home-outline'} size={22} />
          ),
          title: mode === 'MERCHANT' ? 'Overview' : 'Home',
        }}
      />
      <Tabs.Screen
        name="pay"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              color={color as string}
              name={
                focused
                  ? mode === 'MERCHANT'
                    ? 'grid'
                    : 'scan'
                  : mode === 'MERCHANT'
                    ? 'grid-outline'
                    : 'scan-outline'
              }
              size={22}
            />
          ),
          title: mode === 'MERCHANT' ? 'POS' : 'Pay',
        }}
      />
      <Tabs.Screen
        name="markets"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons color={color as string} name={focused ? 'pulse' : 'pulse-outline'} size={22} />
          ),
          title: 'Markets',
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <Ionicons color={color as string} name={focused ? 'person' : 'person-outline'} size={22} />
          ),
          title: 'Profile',
        }}
      />
    </Tabs>
  )
}
