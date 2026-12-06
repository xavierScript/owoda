import { Text, View } from 'react-native'
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg'
import { formatNgn } from '../util/format-ngn'

interface Candle {
  timestamp: number
  closeNgn: number
}

export function NgnSparkline({ candles, height = 140 }: { candles: Candle[]; height?: number }) {
  if (!candles || candles.length < 2) {
    return (
      <View
        style={{ height }}
        className="items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900"
      >
        <Text className="text-xs text-neutral-500">Not enough OHLCV points yet</Text>
      </View>
    )
  }

  const width = 320
  const padY = 12
  const values = candles.map((c) => c.closeNgn)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1

  const isUp = values[values.length - 1] >= values[0]
  const stroke = isUp ? '#059669' : '#DC2626'

  const points = values.map((val, idx) => {
    const x = (idx / (values.length - 1)) * width
    const y = height - padY - ((val - min) / span) * (height - padY * 2)
    return { x, y }
  })

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ')

  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`

  return (
    <View className="overflow-hidden rounded-2xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-900">
      <View className="mb-2 flex-row items-center justify-between">
        <Text className="text-xs text-neutral-500 dark:text-neutral-400">High: {formatNgn(max)}</Text>
        <Text className="text-xs text-neutral-500 dark:text-neutral-400">Low: {formatNgn(min)}</Text>
      </View>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="owodaArea" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={stroke} stopOpacity={0.28} />
            <Stop offset="100%" stopColor={stroke} stopOpacity={0.01} />
          </LinearGradient>
        </Defs>
        <Path d={areaPath} fill="url(#owodaArea)" />
        <Path d={linePath} fill="none" stroke={stroke} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  )
}
