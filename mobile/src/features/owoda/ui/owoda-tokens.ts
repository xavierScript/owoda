import type { TextStyle, ViewStyle } from 'react-native'

export const TABULAR_NUMS: TextStyle = {
  fontVariant: ['tabular-nums'],
}

export const PRESS_FEEDBACK: ViewStyle = {
  opacity: 0.82,
  transform: [{ scale: 0.985 }],
}

export function cardElevation(isDark: boolean): ViewStyle {
  if (isDark) return {}
  return {
    shadowColor: '#0C120E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 2,
  }
}

export const OWODA_COLORS = {
  light: {
    canvas: '#F6F7F5',
    surface: '#FFFFFF',
    subtle: '#EFF1EE',
    hairline: '#E4E7E3',
    ink: '#0C120E',
    muted: '#5A655E',
    accent: '#0A6B49',
    accentPressed: '#075238',
    accentSoft: '#E7F3EE',
    positive: '#0F7B4B',
    caution: '#B45309',
    cautionSoft: '#FEF3C7',
    danger: '#B91C1C',
    dangerSoft: '#FEE2E2',
  },
  dark: {
    canvas: '#0A0D0B',
    surface: '#121714',
    subtle: '#1B221E',
    hairline: '#232B26',
    ink: '#F3F5F4',
    muted: '#8E9B93',
    accent: '#16A36D',
    accentPressed: '#0F8A5B',
    accentSoft: '#0F2A1F',
    positive: '#22C58B',
    caution: '#F59E0B',
    cautionSoft: '#2E220B',
    danger: '#F87171',
    dangerSoft: '#2D1414',
  },
  terminal: {
    surface: '#111815',
    surfaceElevated: '#1A2420',
    hairline: '#24312B',
    ink: '#F4F7F5',
    muted: '#94A69D',
    accent: '#22C58B',
  },
} as const
