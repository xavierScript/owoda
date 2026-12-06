import { prisma } from '../lib/prisma.js'

interface PushPayload {
  walletAddress: string
  alertId?: string
  type: 'PRICE_WATCH' | 'PAYMENT_RECEIVED' | 'PAYMENT_SENT'
  title: string
  body: string
  data?: Record<string, unknown>
}

export async function notifyWallet(payload: PushPayload): Promise<void> {
  await prisma.alertNotification.create({
    data: {
      walletAddress: payload.walletAddress,
      alertId: payload.alertId,
      type: payload.type,
      title: payload.title,
      body: payload.body,
      payload: (payload.data ?? {}) as object,
    },
  })

  const profile = await prisma.walletProfile.findUnique({
    where: { address: payload.walletAddress },
    select: { pushToken: true },
  })

  if (!profile?.pushToken || !profile.pushToken.startsWith('ExponentPushToken[')) {
    return
  }

  try {
    await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-Encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: profile.pushToken,
        sound: 'default',
        title: payload.title,
        body: payload.body,
        data: {
          type: payload.type,
          ...payload.data,
        },
      }),
    })
  } catch (error) {
    console.warn('Expo push delivery failed:', error)
  }
}
