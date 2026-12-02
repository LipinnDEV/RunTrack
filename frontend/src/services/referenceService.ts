import type { Preferences, RunLocation, UserProfile } from '../types'
import { request } from './api'

export const locationService = {
  list: (signal?: AbortSignal) => request<RunLocation[]>('/locations', { signal }),
  create: (name: string) => request<RunLocation>('/locations', { method: 'POST', body: { name } }),
  rename: (id: number, name: string) => request<RunLocation>(`/locations/${id}`, { method: 'PUT', body: { name } }),
  remove: (id: number) => request<void>(`/locations/${id}`, { method: 'DELETE' }),
}

export const userService = {
  me: (signal?: AbortSignal) => request<UserProfile>('/users/me', { signal }),
  update: (name: string) => request<UserProfile>('/users/me', { method: 'PUT', body: { name } }),
}

export const preferencesService = {
  get: (signal?: AbortSignal) => request<Preferences>('/preferences', { signal }),
  update: (preferences: Preferences) => request<Preferences>('/preferences', { method: 'PUT', body: preferences }),
}
