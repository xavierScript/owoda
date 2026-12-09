import { createMMKV } from 'react-native-mmkv'

const offlineStorage = createMMKV({ id: 'owoda-offline-cache' })

interface CachedSnapshot<T> {
  data: T
  cachedAt: number
}

export function readOfflineSnapshot<T>(key: string, maxAgeMs = 7 * 24 * 60 * 60_000): CachedSnapshot<T> | null {
  const raw = offlineStorage.getString(key)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as CachedSnapshot<T>
    if (!parsed || typeof parsed.cachedAt !== 'number' || parsed.data === undefined) {
      return null
    }
    if (Date.now() - parsed.cachedAt > maxAgeMs) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function writeOfflineSnapshot<T>(key: string, data: T): void {
  try {
    const payload: CachedSnapshot<T> = {
      data,
      cachedAt: Date.now(),
    }
    offlineStorage.set(key, JSON.stringify(payload))
  } catch {
    // Ignore storage quota issues so network reads never fail
  }
}

export function readLastKnownSolBalance(cluster: string, address: string): number | null {
  const key = `last-sol:${cluster}:${address}`
  const val = offlineStorage.getNumber(key)
  return val === undefined || Number.isNaN(val) ? null : val
}

export function writeLastKnownSolBalance(cluster: string, address: string, solBalance: number): void {
  if (!Number.isFinite(solBalance) || solBalance < 0) return
  offlineStorage.set(`last-sol:${cluster}:${address}`, solBalance)
}
