import { describe, expect, it } from 'vitest'
import { durationToSeconds, parseDistance, secondsToParts } from './duration'

describe('parseDistance', () => {
  it('aceita vírgula ou ponto e limita a 3 casas', () => {
    expect(parseDistance('5,2')).toBe(5.2)
    expect(parseDistance(' 5.234 ')).toBe(5.234)
    expect(parseDistance('5.23456')).toBe(5.235)
  })

  it('retorna null para vazio ou texto inválido', () => {
    expect(parseDistance('')).toBeNull()
    expect(parseDistance('abc')).toBeNull()
  })
})

describe('durationToSeconds', () => {
  it('trata campos vazios como zero', () => {
    expect(durationToSeconds({ hours: '', minutes: '30', seconds: '' })).toBe(1800)
    expect(durationToSeconds({ hours: '1', minutes: '5', seconds: '9' })).toBe(3909)
  })

  it('rejeita minutos ou segundos acima de 59, decimais e negativos', () => {
    expect(durationToSeconds({ hours: '', minutes: '60', seconds: '' })).toBeNull()
    expect(durationToSeconds({ hours: '', minutes: '', seconds: '75' })).toBeNull()
    expect(durationToSeconds({ hours: '', minutes: '1.5', seconds: '' })).toBeNull()
    expect(durationToSeconds({ hours: '-1', minutes: '', seconds: '' })).toBeNull()
  })

  it('converte de volta para horas, minutos e segundos', () => {
    expect(secondsToParts(3909)).toEqual({ hours: '1', minutes: '5', seconds: '9' })
  })
})
