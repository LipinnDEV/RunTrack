import { describe, expect, it } from 'vitest'
import { formatGoalValue } from './goals'

describe('formatGoalValue', () => {
  it('formata metas de distância em km', () => {
    expect(formatGoalValue('WEEKLY_DISTANCE_KM', 7)).toBe('7,00 km')
  })

  it('formata metas de quantidade com singular e plural', () => {
    expect(formatGoalValue('WEEKLY_RUNS', 1)).toBe('1 corrida')
    expect(formatGoalValue('MONTHLY_RUNS', 3)).toBe('3 corridas')
  })
})
