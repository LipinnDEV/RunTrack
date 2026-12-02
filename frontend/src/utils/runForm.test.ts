import { describe, expect, it } from 'vitest'
import { todayISO } from './format'
import { buildRunPayload, emptyFormValues, previewPace } from './runForm'
import type { RunFormValues } from './runForm'

const valid: RunFormValues = {
  date: '2026-11-01',
  locationId: '1',
  distanceKm: '5',
  hours: '',
  minutes: '30',
  seconds: '',
  routeType: 'ASPHALT',
  notes: '  ok ',
}

describe('buildRunPayload', () => {
  it('monta o payload com notas aparadas', () => {
    const { payload, errors } = buildRunPayload(valid)
    expect(errors).toEqual({})
    expect(payload).toEqual({
      date: '2026-11-01',
      locationId: 1,
      distanceKm: 5,
      durationSeconds: 1800,
      routeType: 'ASPHALT',
      notes: 'ok',
    })
  })

  it('transforma observações em branco em null', () => {
    expect(buildRunPayload({ ...valid, notes: '   ' }).payload?.notes).toBeNull()
  })

  it('aponta todos os campos inválidos de uma vez', () => {
    const { payload, errors } = buildRunPayload({ ...valid, distanceKm: '0', minutes: '', date: '', locationId: '' })
    expect(payload).toBeNull()
    expect(Object.keys(errors).sort()).toEqual(['date', 'distanceKm', 'duration', 'locationId'])
  })

  it('recusa data no futuro', () => {
    expect(buildRunPayload({ ...valid, date: '2999-01-01' }).errors.date).toBe('A data não pode estar no futuro')
  })
})

describe('previewPace', () => {
  it('calcula o pace enquanto o usuário digita', () => {
    expect(previewPace(valid)).toBe('6:00')
    expect(previewPace({ ...valid, distanceKm: '5,23', minutes: '31', seconds: '12' })).toBe('5:58')
  })

  it('não mostra pace sem distância ou duração válidas', () => {
    expect(previewPace({ ...valid, distanceKm: '' })).toBeNull()
    expect(previewPace({ ...valid, minutes: '' })).toBeNull()
  })
})

describe('emptyFormValues', () => {
  const locations = [
    { id: 1, name: 'Parque Ramiro Ruediger' },
    { id: 2, name: 'Rua' },
  ]

  it('usa o primeiro local e a data de hoje por padrão', () => {
    const values = emptyFormValues(locations)
    expect(values.locationId).toBe('1')
    expect(values.date).toBe(todayISO())
  })

  it('respeita o local padrão das preferências', () => {
    expect(emptyFormValues(locations, { defaultLocationId: 2 }).locationId).toBe('2')
    expect(emptyFormValues(locations, { defaultLocationId: 99 }).locationId).toBe('1')
  })

  it('aceita uma data passada válida e ignora data inválida ou futura', () => {
    expect(emptyFormValues(locations, { date: '2026-01-05' }).date).toBe('2026-01-05')
    expect(emptyFormValues(locations, { date: 'abc' }).date).toBe(todayISO())
    expect(emptyFormValues(locations, { date: '2999-01-01' }).date).toBe(todayISO())
  })
})
