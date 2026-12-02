import type { Run, StatsSummary } from '../types'
import { request } from './api'

export const statsService = {
  summary: (from: string, to: string, signal?: AbortSignal) =>
    request<StatsSummary>(`/stats?${new URLSearchParams({ from, to }).toString()}`, { signal }),
}

export const calendarService = {
  month: (year: number, month: number, signal?: AbortSignal) =>
    request<Run[]>(`/calendar?year=${year}&month=${month}`, { signal }),
}
