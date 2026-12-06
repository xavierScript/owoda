import Constants from 'expo-constants'
import {
  AndroidImportance,
  SchedulableTriggerInputTypes,
  getExpoPushTokenAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications'
import { Platform } from 'react-native'

setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
})

export async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (Platform.OS === 'android') {
    await setNotificationChannelAsync('owoda-alerts', {
      name: 'Owoda Price Watch & Payments',
      importance: AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 150, 250],
      lightColor: '#059669',
    })
  }

  const { status: existingStatus } = await getPermissionsAsync()
  let finalStatus = existingStatus
  if (existingStatus !== 'granted') {
    const { status } = await requestPermissionsAsync()
    finalStatus = status
  }

  if (finalStatus !== 'granted') {
    return null
  }

  try {
    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId
    const tokenRes = await getExpoPushTokenAsync(
      projectId ? { projectId } : undefined,
    )
    return tokenRes.data ?? null
  } catch {
    // Local notifications still work even before an EAS projectId is linked
    return null
  }
}

export async function triggerLocalNotification(title: string, body: string): Promise<void> {
  try {
    await scheduleNotificationAsync({
      content: { title, body, sound: true },
      trigger: null,
    })
  } catch {
    // Ignore if notifications aren't permitted
  }
}

export async function scheduleWeeklySavingsReminder(
  goalName: string,
  dayIndexZeroSun: number,
): Promise<void> {
  try {
    // Expo weekly weekday uses 1 = Sunday .. 7 = Saturday
    const weekday = Math.max(1, Math.min(7, dayIndexZeroSun + 1))
    await scheduleNotificationAsync({
      content: {
        title: `Time to top up "${goalName}"`,
        body: 'Stay consistent with your Owoda Target Save goal in Naira.',
        sound: true,
      },
      trigger: {
        type: SchedulableTriggerInputTypes.WEEKLY,
        weekday,
        hour: 9,
        minute: 0,
      },
    })
  } catch {
    // Ignore if notifications aren't permitted
  }
}
