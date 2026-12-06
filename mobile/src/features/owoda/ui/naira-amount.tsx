import { Text, View } from 'react-native'
import { TABULAR_NUMS } from './owoda-tokens'

type NairaSize = 'hero' | 'xl' | 'lg' | 'md' | 'sm'

const SIZE_MAP: Record<NairaSize, { symbol: number; digits: number; tracking: number; weight: '600' | '700' | '800' }> = {
  hero: { symbol: 30, digits: 42, tracking: -1.4, weight: '800' },
  xl: { symbol: 24, digits: 34, tracking: -1.1, weight: '800' },
  lg: { symbol: 18, digits: 24, tracking: -0.6, weight: '700' },
  md: { symbol: 13, digits: 16, tracking: -0.2, weight: '700' },
  sm: { symbol: 11, digits: 13, tracking: 0, weight: '600' },
}

export function NairaAmount({
  amount,
  size = 'hero',
  color,
  signed = false,
  compact = false,
  masked = false,
  align = 'left',
}: {
  amount: number | null | undefined
  size?: NairaSize
  color: string
  signed?: boolean
  compact?: boolean
  masked?: boolean
  align?: 'left' | 'center' | 'right'
}) {
  const num = amount === null || amount === undefined || Number.isNaN(amount) ? 0 : amount
  const sign = masked ? '' : signed ? (num > 0 ? '+' : num < 0 ? '-' : '') : num < 0 ? '-' : ''
  const abs = Math.abs(num)

  let formattedDigits = '0'
  if (masked) {
    formattedDigits = '•••••'
  } else if (compact) {
    if (abs >= 1_000_000_000_000) formattedDigits = `${(abs / 1_000_000_000_000).toFixed(2)}T`
    else if (abs >= 1_000_000_000) formattedDigits = `${(abs / 1_000_000_000).toFixed(2)}B`
    else if (abs >= 1_000_000) formattedDigits = `${(abs / 1_000_000).toFixed(2)}M`
    else if (abs >= 1_000) formattedDigits = `${(abs / 1_000).toFixed(1)}K`
    else formattedDigits = abs.toLocaleString('en-NG', { maximumFractionDigits: 0 })
  } else if (abs > 0 && abs < 1) {
    formattedDigits = abs.toFixed(4)
  } else {
    formattedDigits = abs.toLocaleString('en-NG', {
      minimumFractionDigits: abs < 100 && abs > 0 ? 2 : 0,
      maximumFractionDigits: abs < 100 && abs > 0 ? 2 : 0,
    })
  }

  const spec = SIZE_MAP[size]
  const justify =
    align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start'

  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: justify }}>
      {sign ? (
        <Text
          style={[
            TABULAR_NUMS,
            {
              color,
              fontSize: spec.symbol,
              fontWeight: '600',
              opacity: 0.78,
              marginRight: 1,
            },
          ]}
        >
          {sign}
        </Text>
      ) : null}
      <Text
        style={[
          TABULAR_NUMS,
          {
            color,
            fontSize: spec.symbol,
            fontWeight: '600',
            opacity: 0.72,
            marginRight: 2,
          },
        ]}
      >
        ₦
      </Text>
      <Text
        style={[
          TABULAR_NUMS,
          {
            color,
            fontSize: spec.digits,
            fontWeight: spec.weight,
            letterSpacing: spec.tracking,
          },
        ]}
      >
        {formattedDigits}
      </Text>
    </View>
  )
}
