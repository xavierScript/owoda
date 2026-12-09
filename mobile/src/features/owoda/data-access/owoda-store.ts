import { useStore } from '@nanostores/react'
import { atom } from 'nanostores'
import { createMMKV } from 'react-native-mmkv'

export type OwodaMode = 'BUYER' | 'MERCHANT'

export interface BeneficiaryRecord {
  address: string
  skrDomain: string | null
  nickname: string
  lastTokenSymbol: string
  lastAmountNgn: number
  lastSentAt: string
  sendCount: number
}

const storage = createMMKV({ id: 'owoda-preferences' })
const MAX_BENEFICIARIES = 20

function readString(key: string, fallback: string): string {
  return storage.getString(key) ?? fallback
}

function readBool(key: string, fallback: boolean): boolean {
  const val = storage.getBoolean(key)
  return val === undefined ? fallback : val
}

function readBeneficiaries(): BeneficiaryRecord[] {
  const raw = storage.getString('beneficiaries')
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as BeneficiaryRecord[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function persistBeneficiaries(list: BeneficiaryRecord[]) {
  const trimmed = list.slice(0, MAX_BENEFICIARIES)
  $beneficiaries.set(trimmed)
  storage.set('beneficiaries', JSON.stringify(trimmed))
}

export const $owodaMode = atom<OwodaMode>((readString('mode', 'BUYER') as OwodaMode) || 'BUYER')
export const $demoMainnetPreview = atom<boolean>(readBool('demoMainnetPreview', false))
export const $businessName = atom<string>(readString('businessName', 'Owoda Store'))
export const $businessCategory = atom<string>(readString('businessCategory', 'Retail & Dining'))
export const $hasCompletedOnboarding = atom<boolean>(readBool('hasCompletedOnboarding', false))
export const $hasSeenHomeTips = atom<boolean>(readBool('hasSeenHomeTips', false))
export const $soundboxEnabled = atom<boolean>(readBool('soundboxEnabled', true))
export const $hideBalances = atom<boolean>(readBool('hideBalances', false))
export const $beneficiaries = atom<BeneficiaryRecord[]>(readBeneficiaries())

export function setOwodaMode(mode: OwodaMode) {
  $owodaMode.set(mode)
  storage.set('mode', mode)
}

export function setDemoMainnetPreview(enabled: boolean) {
  $demoMainnetPreview.set(enabled)
  storage.set('demoMainnetPreview', enabled)
}

export function setBusinessInfo(name: string, category: string) {
  $businessName.set(name)
  $businessCategory.set(category)
  storage.set('businessName', name)
  storage.set('businessCategory', category)
}

export function setOnboardingCompleted(completed: boolean) {
  $hasCompletedOnboarding.set(completed)
  storage.set('hasCompletedOnboarding', completed)
}

export function setHasSeenHomeTips(seen: boolean) {
  $hasSeenHomeTips.set(seen)
  storage.set('hasSeenHomeTips', seen)
}

export function setSoundboxEnabled(enabled: boolean) {
  $soundboxEnabled.set(enabled)
  storage.set('soundboxEnabled', enabled)
}

export function setHideBalances(hidden: boolean) {
  $hideBalances.set(hidden)
  storage.set('hideBalances', hidden)
}

export function toggleHideBalances() {
  setHideBalances(!$hideBalances.get())
}

export function upsertBeneficiary(entry: {
  address: string
  skrDomain?: string | null
  nickname?: string | null
  tokenSymbol: string
  amountNgn: number
}) {
  const existing = $beneficiaries.get()
  const idx = existing.findIndex(
    (b) =>
      b.address === entry.address ||
      (entry.skrDomain && b.skrDomain?.toLowerCase() === entry.skrDomain.toLowerCase()),
  )
  const prev = idx >= 0 ? existing[idx] : null
  const defaultLabel =
    entry.nickname?.trim() ||
    prev?.nickname ||
    entry.skrDomain ||
    `${entry.address.slice(0, 4)}…${entry.address.slice(-4)}`

  const updated: BeneficiaryRecord = {
    address: entry.address,
    skrDomain: entry.skrDomain ?? prev?.skrDomain ?? null,
    nickname: defaultLabel,
    lastTokenSymbol: entry.tokenSymbol,
    lastAmountNgn: entry.amountNgn,
    lastSentAt: new Date().toISOString(),
    sendCount: (prev?.sendCount ?? 0) + 1,
  }

  const next = [updated, ...existing.filter((_, i) => i !== idx)]
  persistBeneficiaries(next)
}

export function updateBeneficiaryNickname(address: string, nickname: string) {
  const clean = nickname.trim()
  if (!clean) return
  const next = $beneficiaries.get().map((b) => (b.address === address ? { ...b, nickname: clean } : b))
  persistBeneficiaries(next)
}

export function removeBeneficiary(address: string) {
  const next = $beneficiaries.get().filter((b) => b.address !== address)
  persistBeneficiaries(next)
}

export function useOwodaMode() {
  return useStore($owodaMode)
}

export function useDemoMainnetPreview() {
  return useStore($demoMainnetPreview)
}

export function useBusinessInfo() {
  const businessName = useStore($businessName)
  const businessCategory = useStore($businessCategory)
  return { businessName, businessCategory }
}

export function useHasCompletedOnboarding() {
  return useStore($hasCompletedOnboarding)
}

export function useHasSeenHomeTips() {
  return useStore($hasSeenHomeTips)
}

export function useSoundboxEnabled() {
  return useStore($soundboxEnabled)
}

export function useHideBalances() {
  return useStore($hideBalances)
}

export function useBeneficiaries() {
  return useStore($beneficiaries)
}
