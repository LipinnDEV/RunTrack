import type { Page, Run, RunFilters, RunPayload } from '../types'
import { request } from './api'

export const PAGE_SIZE = 10

export function buildRunQuery(filters: RunFilters): string {
  const params = new URLSearchParams()
  if (filters.search.trim()) params.set('search', filters.search.trim())
  if (filters.locationId) params.set('locationId', filters.locationId)
  if (filters.from) params.set('from', filters.from)
  if (filters.to) params.set('to', filters.to)
  params.set('direction', filters.direction)
  params.set('page', String(filters.page))
  params.set('size', String(PAGE_SIZE))
  return params.toString()
}

export const runService = {
  list: (filters: RunFilters, signal?: AbortSignal) =>
    request<Page<Run>>(`/runs?${buildRunQuery(filters)}`, { signal }),
  get: (id: number, signal?: AbortSignal) => request<Run>(`/runs/${id}`, { signal }),
  create: (payload: RunPayload) => request<Run>('/runs', { method: 'POST', body: payload }),
  update: (id: number, payload: RunPayload) => request<Run>(`/runs/${id}`, { method: 'PUT', body: payload }),
  remove: (id: number) => request<void>(`/runs/${id}`, { method: 'DELETE' }),
}
