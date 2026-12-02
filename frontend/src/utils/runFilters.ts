import type { RunFilters } from '../types'

export const defaultFilters: RunFilters = {
  search: '',
  locationId: '',
  from: '',
  to: '',
  direction: 'desc',
  page: 0,
}

export function filtersFromParams(params: URLSearchParams): RunFilters {
  const page = Number(params.get('page') ?? 0)
  return {
    search: params.get('search') ?? '',
    locationId: params.get('locationId') ?? '',
    from: params.get('from') ?? '',
    to: params.get('to') ?? '',
    direction: params.get('direction') === 'asc' ? 'asc' : 'desc',
    page: Number.isInteger(page) && page > 0 ? page : 0,
  }
}

/** Só grava na URL o que difere do padrão, mantendo links curtos. */
export function filtersToParams(filters: RunFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.search.trim()) params.set('search', filters.search.trim())
  if (filters.locationId) params.set('locationId', filters.locationId)
  if (filters.from) params.set('from', filters.from)
  if (filters.to) params.set('to', filters.to)
  if (filters.direction === 'asc') params.set('direction', 'asc')
  if (filters.page > 0) params.set('page', String(filters.page))
  return params
}

export function hasActiveFilters(filters: RunFilters): boolean {
  return Boolean(filters.search.trim() || filters.locationId || filters.from || filters.to)
}
