import { capitalizeFirst, formatDate, formatDayMonth, toISODate } from './format'

export type PeriodKind = 'week' | 'month' | 'year' | 'custom'
export type RangeKind = Exclude<PeriodKind, 'custom'>

export interface DateRange {
  from: string
  to: string
}

const monthYearFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })

/** firstDay: 0 = domingo, 1 = segunda. */
export function startOfWeek(date: Date, firstDay: 0 | 1): Date {
  const offset = (date.getDay() - firstDay + 7) % 7
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - offset)
}

export function rangeFor(kind: RangeKind, reference: Date, firstDay: 0 | 1): DateRange {
  const year = reference.getFullYear()
  const month = reference.getMonth()

  if (kind === 'week') {
    const start = startOfWeek(reference, firstDay)
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6)
    return { from: toISODate(start), to: toISODate(end) }
  }
  if (kind === 'month') {
    return { from: toISODate(new Date(year, month, 1)), to: toISODate(new Date(year, month + 1, 0)) }
  }
  return { from: toISODate(new Date(year, 0, 1)), to: toISODate(new Date(year, 11, 31)) }
}

export function shiftReference(kind: RangeKind, reference: Date, delta: number): Date {
  const year = reference.getFullYear()
  const month = reference.getMonth()
  if (kind === 'week') return new Date(year, month, reference.getDate() + 7 * delta)
  if (kind === 'month') return new Date(year, month + delta, 1)
  return new Date(year + delta, 0, 1)
}

export function describeRange(kind: PeriodKind, range: DateRange, reference: Date): string {
  if (kind === 'month') return capitalizeFirst(monthYearFormatter.format(reference))
  if (kind === 'year') return String(reference.getFullYear())
  if (kind === 'week') return `${formatDayMonth(range.from)} a ${formatDate(range.to)}`
  return `${formatDate(range.from)} a ${formatDate(range.to)}`
}
