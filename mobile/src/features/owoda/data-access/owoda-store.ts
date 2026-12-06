import { useStore } from '@nanostores/react'
import { atom } from 'nanostores'
import { createMMKV } from 'react-native-mmkv'

export type OwodaMode = 'BUYER' | 'MERCHANT'

const storage = createMMKV({ id: 'owoda-preferences' })

function readString(key: string, fallback: string): string {
  return storage.getString(key) ?? fallback
}

function readBool(key: string, fallback: boolean): boolean {
  const val = storage.getBoolean(key)
  return val === undefined ? fallback : val
}

export const $owodaMode = atom<OwodaMode>((readString('mode', 'BUYER') as OwodaMode) || 'BUYER')
export const $demoMainnetPreview = atom<boolean>(readBool('demoMainnetPreview', false))
export const $businessName = atom<string>(readString('businessName', 'Owoda Store'))
export const $businessCategory = atom<string>(readString('businessCategory', 'Retail & Dining'))
export const $hasCompletedOnboarding = atom<boolean>(readBool('hasCompletedOnboarding', false))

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
