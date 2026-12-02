import type { Goal, GoalType } from '../types'
import { request } from './api'

export const goalService = {
  list: (signal?: AbortSignal) => request<Goal[]>('/goals', { signal }),
  save: (type: GoalType, target: number) => request<Goal>(`/goals/${type}`, { method: 'PUT', body: { target } }),
  remove: (type: GoalType) => request<void>(`/goals/${type}`, { method: 'DELETE' }),
}
