interface CacheEntry<T> {
  value: T
  expiresAt: number
}

export class TtlCache {
  private store = new Map<string, CacheEntry<unknown>>()

  get<T>(key: string): T | undefined {
    const entry = this.store.get(key)
    if (!entry) return undefined
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key)
      return undefined
    }
    return entry.value as T
  }

  set<T>(key: string, value: T, ttlMs: number): void {
    this.store.set(key, { value, expiresAt: Date.now() + ttlMs })
    if (this.store.size > 2000) {
      const now = Date.now()
      for (const [k, v] of this.store.entries()) {
        if (now > v.expiresAt) this.store.delete(k)
      }
    }
  }

  async getOrSet<T>(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T> {
    const existing = this.get<T>(key)
    if (existing !== undefined) return existing
    const value = await loader()
    this.set(key, value, ttlMs)
    return value
  }
}

export const cache = new TtlCache()
