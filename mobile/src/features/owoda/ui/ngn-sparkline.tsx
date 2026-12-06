import { Text, View } from 'react-native'
import Svg, { Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { formatNgn, formatPct } from '../util/format-ngn'
import { OWODA_COLORS, TABULAR_NUMS } from './owoda-tokens'

interface Candle {
  timestamp: number
  closeNgn: number
}

export function NgnSparkline({ candles, height = 160 }: { candles: Candle[]; height?: number }) {
  const { isDark } = useTheme()
  const palette = isDark ? OWODA_COLORS.dark : OWODA_COLORS.light

  if (!candles || candles.length < 2) {
    return (
      <View
        style={{
          height,
          borderRadius: 18,
          backgroundColor: palette.surface,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ fontSize: 12, color: palette.muted }}>
          Price chart unavailable for this timeframe
        </Text>
      </View>
    )
  }

  const width = 320
  const padTop = 14
  const padBottom = 14
  const values = candles.map((c) => c.closeNgn)
  const first = values[0]
  const last = values[values.length - 1]
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const periodDeltaPct = first > 0 ? ((last - first) / first) * 100 : 0

  const isUp = last >= first
  const stroke = isUp ? palette.positive : palette.danger

  const points = values.map((val, idx) => {
    const x = (idx / (values.length - 1)) * width
    const y = height - padBottom - ((val - min) / span) * (height - padTop - padBottom)
    return { x, y }
  })

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ')
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`

  return (
    <View
      style={{
        backgroundColor: palette.surface,
        borderRadius: 18,
        padding: 16,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 10,
        }}
      >
        <Text style={[TABULAR_NUMS, { fontSize: 11, color: palette.muted }]}>
          H {formatNgn(max)}
        </Text>
        <Text style={[TABULAR_NUMS, { fontSize: 11, fontWeight: '600', color: stroke }]}>
          {formatPct(periodDeltaPct)} range
        </Text>
      </View>

      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="owodaChartFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={stroke} stopOpacity={0.18} />
            <Stop offset="100%" stopColor={stroke} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Line
          x1="0"
          y1={padTop}
          x2={width}
          y2={padTop}
          stroke={palette.hairline}
          strokeWidth={1}
          strokeDasharray="3 4"
        />
        <Line
          x1="0"
          y1={height / 2}
          x2={width}
          y2={height / 2}
          stroke={palette.hairline}
          strokeWidth={1}
          strokeDasharray="3 4"
        />
        <Line
          x1="0"
          y1={height - padBottom}
          x2={width}
          y2={height - padBottom}
          stroke={palette.hairline}
          strokeWidth={1}
          strokeDasharray="3 4"
        />
        <Path d={areaPath} fill="url(#owodaChartFill)" />
        <Path
          d={linePath}
          fill="none"
          stroke={stroke}
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
        <Text style={[TABULAR_NUMS, { fontSize: 11, color: palette.muted }]}>
          L {formatNgn(min)}
        </Text>
        <Text style={[TABULAR_NUMS, { fontSize: 11, color: palette.muted }]}>
          Close {formatNgn(last)}
        </Text>
      </View>
    </View>
  )
}
