import { describe, expect, it } from 'vitest'
import { buildMonthGrid, groupRunsByDate } from './calendar'
import type { Run } from '../types'

describe('buildMonthGrid', () => {
  it('monta semanas completas começando na segunda-feira', () => {
    const cells = buildMonthGrid(2026, 10, 1)
    expect(cells).toHaveLength(42)
    expect(cells[0]).toEqual({ iso: '2026-10-26', day: 26, inMonth: false })
    expect(cells[6]).toEqual({ iso: '2026-11-01', day: 1, inMonth: true })
    expect(cells[41].iso).toBe('2026-12-06')
  })

  it('monta semanas completas começando no domingo', () => {
    const cells = buildMonthGrid(2026, 10, 0)
    expect(cells).toHaveLength(35)
    expect(cells[0]).toEqual({ iso: '2026-11-01', day: 1, inMonth: true })
    expect(cells[34].iso).toBe('2026-12-05')
  })

  it('marca apenas os dias do mês como inMonth', () => {
    expect(buildMonthGrid(2026, 10, 1).filter((cell) => cell.inMonth)).toHaveLength(30)
    expect(buildMonthGrid(2028, 1, 1).filter((cell) => cell.inMonth)).toHaveLength(29)
  })
})

describe('groupRunsByDate', () => {
  const run = (id: number, date: string) => ({ id, date }) as Run

  it('agrupa por data mantendo a ordem', () => {
    const grouped = groupRunsByDate([run(1, '2026-11-02'), run(2, '2026-11-03'), run(3, '2026-11-02')])
    expect(grouped.get('2026-11-02')?.map((item) => item.id)).toEqual([1, 3])
    expect(grouped.get('2026-11-03')?.map((item) => item.id)).toEqual([2])
    expect(grouped.get('2026-11-04')).toBeUndefined()
  })
})
