import type { RunFilters, StatsSummary } from '../types'
import { buildRunQuery, runService } from '../services/runService'
import { dashboardService } from '../services/dashboardService'
import { goalService } from '../services/goalService'
import { locationService } from '../services/referenceService'
import { calendarService, statsService } from '../services/statsService'
import { useAsync } from './useAsync'

export function useRuns(filters: RunFilters) {
  return useAsync((signal) => runService.list(filters, signal), [buildRunQuery(filters)])
}

export function useRun(id: number) {
  return useAsync((signal) => runService.get(id, signal), [id])
}

export function useLocations() {
  return useAsync((signal) => locationService.list(signal), [])
}

export function useDashboard() {
  return useAsync((signal) => dashboardService.get(signal), [])
}

export function useGoals() {
  return useAsync((signal) => goalService.list(signal), [])
}

/** Retorna null enquanto o período for inválido (ex.: data inicial depois da final). */
export function useStats(from: string, to: string) {
  const valid = Boolean(from) && Boolean(to) && from <= to
  return useAsync<StatsSummary | null>(
    (signal) => (valid ? statsService.summary(from, to, signal) : Promise.resolve(null)),
    [from, to],
  )
}

export function useCalendarMonth(year: number, month: number) {
  return useAsync((signal) => calendarService.month(year, month, signal), [year, month])
}
