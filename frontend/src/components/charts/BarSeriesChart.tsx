import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { axisTick, chartColors, tooltipProps } from './chartTheme'

export interface BarDatum {
  label: string
  value: number
}

interface BarSeriesChartProps {
  data: BarDatum[]
  seriesName: string
  ariaLabel: string
  formatValue?: (value: number) => string
  tooltipLabelPrefix?: string
  allowDecimals?: boolean
}

export function BarSeriesChart({
  data,
  seriesName,
  ariaLabel,
  formatValue = String,
  tooltipLabelPrefix = '',
  allowDecimals = true,
}: BarSeriesChartProps) {
  return (
    <div role="img" aria-label={ariaLabel} className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
          <CartesianGrid vertical={false} stroke={chartColors.grid} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axisTick} interval="preserveStartEnd" />
          <YAxis tickLine={false} axisLine={false} width={44} tick={axisTick} allowDecimals={allowDecimals} />
          <Tooltip
            {...tooltipProps}
            cursor={{ fill: chartColors.cursor }}
            labelFormatter={(label) => `${tooltipLabelPrefix}${String(label)}`}
            formatter={(value): [string, string] => [formatValue(Number(value)), seriesName]}
          />
          <Bar dataKey="value" name={seriesName} fill={chartColors.accent} radius={[4, 4, 0, 0]} maxBarSize={32} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
