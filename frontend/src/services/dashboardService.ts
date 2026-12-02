import type { Dashboard } from '../types'
import { request } from './api'

export const dashboardService = {
  get: (signal?: AbortSignal) => request<Dashboard>('/dashboard', { signal }),
}
