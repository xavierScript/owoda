import '../global.css'

import Ionicons from '@expo/vector-icons/Ionicons'
import { Tabs } from 'expo-router/js-tabs'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AppProviders } from '@/features/core/data-access/app-providers'
import { useIncomingSolWatcher } from '@/features/owoda/data-access/use-incoming-sol-watcher'
import { useHasCompletedOnboarding, useOwodaMode } from '@/features/owoda/data-access/owoda-store'
import { OwodaOnboardingScreen } from '@/features/owoda/owoda-onboarding-screen'
import { OwodaErrorBoundary } from '@/features/owoda/ui/owoda-error-boundary'
import { useTheme } from '@/features/shell/data-access/use-theme'

export default function Layout() {
  return (
    <OwodaErrorBoundary>
      <AppProviders>
        <RootGate />
      </AppProviders>
    </OwodaErrorBoundary>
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
  useIncomingSolWatcher()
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
