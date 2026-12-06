import * as SystemUI from 'expo-system-ui'
import { useEffect } from 'react'
import { Uniwind, useUniwind } from 'uniwind'

export type Theme = 'dark' | 'light' | 'system'
export type ThemeOption = { label: string; name: Theme }

const ACCENT_LIGHT = '#0A6B49'
const ACCENT_DARK = '#16A36D'
const BG_LIGHT = '#F6F7F5'
const BG_DARK = '#0A0D0B'
const SURFACE_LIGHT = '#FFFFFF'
const SURFACE_DARK = '#121714'
const SUBTLE_LIGHT = '#EFF1EE'
const SUBTLE_DARK = '#1B221E'
const HAIRLINE_LIGHT = '#E4E7E3'
const HAIRLINE_DARK = '#232B26'
const FG_LIGHT = '#0C120E'
const FG_DARK = '#F3F5F4'
const MUTED_LIGHT = '#5A655E'
const MUTED_DARK = '#8E9B93'

const themes: ThemeOption[] = [
  { label: 'Light', name: 'light' },
  { label: 'Dark', name: 'dark' },
  { label: 'System', name: 'system' },
]

export interface UseThemeResult {
  activeTheme: Theme
  backgroundColor: string
  surfaceColor: string
  subtleColor: string
  hairlineColor: string
  foregroundColor: string
  iconColor: { default: string; selected: string }
  indicatorColor: string
  isDark: boolean
  isLight: boolean
  mutedColor: string
  navigationHeaderOptions: {
    headerShadowVisible: false
    headerStyle: { backgroundColor: string }
    headerTitleAlign: 'left'
    headerTintColor: string
    headerTitleStyle: { color: string; fontWeight: '700' }
  }
  theme: 'dark' | 'light'
  themes: ThemeOption[]
  tintColor: string
}

export function setTheme(theme: Theme) {
  Uniwind.setTheme(theme)
}

export function useTheme(): UseThemeResult {
  const { hasAdaptiveThemes, theme } = useUniwind()
  const isDark = theme === 'dark'
  const isLight = theme === 'light'
  const backgroundColor = isLight ? BG_LIGHT : BG_DARK
  const surfaceColor = isLight ? SURFACE_LIGHT : SURFACE_DARK
  const subtleColor = isLight ? SUBTLE_LIGHT : SUBTLE_DARK
  const hairlineColor = isLight ? HAIRLINE_LIGHT : HAIRLINE_DARK
  const foregroundColor = isLight ? FG_LIGHT : FG_DARK
  const mutedColor = isLight ? MUTED_LIGHT : MUTED_DARK
  const tintColor = isLight ? ACCENT_LIGHT : ACCENT_DARK

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(backgroundColor).catch(() => undefined)
  }, [backgroundColor])

  return {
    activeTheme: hasAdaptiveThemes ? 'system' : theme,
    backgroundColor,
    surfaceColor,
    subtleColor,
    hairlineColor,
    foregroundColor,
    iconColor: { default: mutedColor, selected: tintColor },
    indicatorColor: isLight ? '#E6F2ED' : '#0E291E',
    isDark,
    isLight,
    mutedColor,
    navigationHeaderOptions: {
      headerShadowVisible: false,
      headerStyle: { backgroundColor },
      headerTitleAlign: 'left',
      headerTintColor: tintColor,
      headerTitleStyle: { color: foregroundColor, fontWeight: '700' },
    },
    theme,
    themes,
    tintColor,
  }
}
