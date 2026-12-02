import type { Run } from '../types'
import { toISODate } from './format'

export interface CalendarCell {
  iso: string
  day: number
  inMonth: boolean
}

/** Células do mês em semanas completas (dias vizinhos incluídos). firstDay: 0 = domingo, 1 = segunda. */
export function buildMonthGrid(year: number, monthIndex: number, firstDay: 0 | 1): CalendarCell[] {
  const leading = (new Date(year, monthIndex, 1).getDay() - firstDay + 7) % 7
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const total = Math.ceil((leading + daysInMonth) / 7) * 7

  return Array.from({ length: total }, (_, index) => {
    const date = new Date(year, monthIndex, 1 - leading + index)
    return { iso: toISODate(date), day: date.getDate(), inMonth: date.getMonth() === monthIndex }
  })
}

/** Agrupa as corridas por data ("AAAA-MM-DD"), mantendo a ordem recebida. */
export function groupRunsByDate(runs: Run[]): Map<string, Run[]> {
  const byDate = new Map<string, Run[]>()
  for (const run of runs) {
    const list = byDate.get(run.date)
    if (list) list.push(run)
    else byDate.set(run.date, [run])
  }
  return byDate
}
