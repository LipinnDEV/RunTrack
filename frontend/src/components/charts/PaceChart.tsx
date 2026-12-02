import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { paceAxis } from '../../utils/chart'
import { formatPace } from '../../utils/format'
import { axisTick, chartColors, tooltipProps } from './chartTheme'

export interface PaceDatum {
  label: string
  pace: number
}

interface PaceChartProps {
  data: PaceDatum[]
  ariaLabel: string
}

/** Eixo invertido: pace menor (mais rápido) aparece no topo. */
export function PaceChart({ data, ariaLabel }: PaceChartProps) {
  const axis = paceAxis(data.map((point) => point.pace))

  return (
    <div role="img" aria-label={ariaLabel} className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -8 }}>
          <CartesianGrid vertical={false} stroke={chartColors.grid} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axisTick} interval="preserveStartEnd" />
          <YAxis
            reversed
            tickLine={false}
            axisLine={false}
            width={48}
            tick={axisTick}
            domain={axis.domain}
            ticks={axis.ticks}
            tickFormatter={(value: number) => formatPace(value)}
          />
          <Tooltip
            {...tooltipProps}
            labelFormatter={(label) => `Corrida de ${String(label)}`}
            formatter={(value): [string, string] => [`${formatPace(Number(value))} min/km`, 'Pace']}
          />
          <Line
            type="monotone"
            dataKey="pace"
            stroke={chartColors.accent}
            strokeWidth={2.5}
            dot={{ r: 3, fill: chartColors.accent, strokeWidth: 0 }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
