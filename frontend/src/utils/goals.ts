import type { GoalType } from '../types'
import { formatDistance } from './format'
import { goalLabels } from './labels'

/** "7,00 km" para metas de distância; "3 corridas" para metas de quantidade. */
export function formatGoalValue(type: GoalType, value: number): string {
  if (goalLabels[type].distance) return formatDistance(value)
  const runs = Math.round(value)
  return `${runs} ${runs === 1 ? 'corrida' : 'corridas'}`
}
