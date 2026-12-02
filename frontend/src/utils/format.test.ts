import { describe, expect, it } from 'vitest'
import {
  capitalizeFirst,
  formatDate,
  formatDayMonth,
  formatDistance,
  formatDuration,
  formatDurationLong,
  formatKm,
  formatLongDate,
  formatMonthLabel,
  formatPace,
  formatWeekday,
  parseISODate,
  toISODate,
} from './format'

describe('formatPace', () => {
  it('formata segundos por km como M:SS', () => {
    expect(formatPace(360)).toBe('6:00')
    expect(formatPace(358)).toBe('5:58')
    expect(formatPace(65)).toBe('1:05')
  })

  it('arredonda antes de separar minutos e segundos (nunca 5:60)', () => {
    expect(formatPace(359.6)).toBe('6:00')
  })
})

describe('formatDuration e formatDurationLong', () => {
  it('usa MM:SS abaixo de 1 hora e H:MM:SS a partir de 1 hora', () => {
    expect(formatDuration(1800)).toBe('30:00')
    expect(formatDuration(59)).toBe('0:59')
    expect(formatDuration(3909)).toBe('1:05:09')
  })

  it('resume o tempo total em horas e minutos', () => {
    expect(formatDurationLong(0)).toBe('0 min')
    expect(formatDurationLong(45 * 60)).toBe('45 min')
    expect(formatDurationLong(3600)).toBe('1 h 00 min')
    expect(formatDurationLong(12 * 3600 + 34 * 60)).toBe('12 h 34 min')
  })
})

describe('distâncias', () => {
  it('usa vírgula decimal', () => {
    expect(formatDistance(5.23)).toBe('5,23 km')
    expect(formatDistance(7)).toBe('7,00 km')
    expect(formatKm(7)).toBe('7,0')
  })
})

describe('datas', () => {
  it('interpreta datas ISO como locais, sem deslocamento de fuso', () => {
    expect(formatDate('2026-11-17')).toBe('17/11/2026')
    expect(toISODate(parseISODate('2026-01-01'))).toBe('2026-01-01')
    expect(toISODate(parseISODate('2026-12-31'))).toBe('2026-12-31')
  })

  it('descreve dia da semana e data por extenso', () => {
    expect(formatWeekday('2026-11-17')).toBe('terça-feira')
    expect(formatLongDate('2026-11-26')).toBe('26 de novembro de 2026')
  })

  it('gera rótulos curtos para gráficos', () => {
    expect(formatDayMonth('2026-11-02')).toBe('02/11')
    expect(formatMonthLabel('2026-11-01')).toBe('nov/26')
    expect(formatMonthLabel('2026-01-01')).toBe('jan/26')
  })

  it('capitaliza só a primeira letra', () => {
    expect(capitalizeFirst('quinta-feira')).toBe('Quinta-feira')
    expect(capitalizeFirst('')).toBe('')
  })
})
