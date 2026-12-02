import { describe, expect, it } from 'vitest'
import { parseISODate, toISODate } from './format'
import { describeRange, rangeFor, shiftReference } from './period'

const quartaFeira = parseISODate('2026-11-18')

describe('rangeFor', () => {
  it('semana começando na segunda-feira', () => {
    expect(rangeFor('week', quartaFeira, 1)).toEqual({ from: '2026-11-16', to: '2026-11-22' })
    expect(rangeFor('week', parseISODate('2026-11-15'), 1)).toEqual({ from: '2026-11-09', to: '2026-11-15' })
  })

  it('semana começando no domingo', () => {
    expect(rangeFor('week', quartaFeira, 0)).toEqual({ from: '2026-11-15', to: '2026-11-21' })
  })

  it('mês e ano', () => {
    expect(rangeFor('month', quartaFeira, 1)).toEqual({ from: '2026-11-01', to: '2026-11-30' })
    expect(rangeFor('month', parseISODate('2028-02-10'), 1)).toEqual({ from: '2028-02-01', to: '2028-02-29' })
    expect(rangeFor('year', quartaFeira, 1)).toEqual({ from: '2026-01-01', to: '2026-12-31' })
  })
})

describe('shiftReference', () => {
  it('avança e recua por semana, mês e ano', () => {
    expect(toISODate(shiftReference('week', quartaFeira, 1))).toBe('2026-11-25')
    expect(toISODate(shiftReference('month', parseISODate('2026-01-31'), 1))).toBe('2026-02-01')
    expect(toISODate(shiftReference('month', parseISODate('2026-01-15'), -1))).toBe('2025-12-01')
    expect(toISODate(shiftReference('year', quartaFeira, -1))).toBe('2025-01-01')
  })
})

describe('describeRange', () => {
  it('descreve cada tipo de período', () => {
    expect(describeRange('month', rangeFor('month', quartaFeira, 1), quartaFeira)).toBe('Novembro de 2026')
    expect(describeRange('year', rangeFor('year', quartaFeira, 1), quartaFeira)).toBe('2026')
    expect(describeRange('week', rangeFor('week', quartaFeira, 1), quartaFeira)).toBe('16/11 a 22/11/2026')
    expect(describeRange('custom', { from: '2026-11-01', to: '2026-11-15' }, quartaFeira)).toBe('01/11/2026 a 15/11/2026')
  })
})
