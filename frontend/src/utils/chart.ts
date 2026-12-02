/** Eixo do gráfico de pace: limites e marcas em múltiplos redondos (15 s, ou 30 s se a faixa for ampla). */
export function paceAxis(values: number[]): { domain: [number, number]; ticks: number[] } {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const step = max - min > 90 ? 30 : 15
  const lower = Math.floor(min / step) * step - step
  const upper = Math.ceil(max / step) * step + step

  const ticks: number[] = []
  for (let value = lower; value <= upper; value += step) ticks.push(value)
  return { domain: [lower, upper], ticks }
}
