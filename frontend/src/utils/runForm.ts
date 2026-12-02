import type { Run, RunLocation, RunPayload, RouteType } from '../types'
import { durationToSeconds, parseDistance, secondsToParts } from './duration'
import { formatPace, todayISO } from './format'

export interface RunFormValues {
  date: string
  locationId: string
  distanceKm: string
  hours: string
  minutes: string
  seconds: string
  routeType: RouteType
  notes: string
}

export type RunFormField = 'date' | 'locationId' | 'distanceKm' | 'duration' | 'routeType' | 'notes'
export type RunFormErrors = Partial<Record<RunFormField, string>>

interface EmptyFormOptions {
  defaultLocationId?: number | null
  date?: string | null
}

export function emptyFormValues(locations: RunLocation[], options: EmptyFormOptions = {}): RunFormValues {
  const preferred = locations.find((location) => location.id === options.defaultLocationId) ?? locations[0]
  const validDate = options.date && /^\d{4}-\d{2}-\d{2}$/.test(options.date) && options.date <= todayISO()
  return {
    date: validDate ? options.date! : todayISO(),
    locationId: preferred ? String(preferred.id) : '',
    distanceKm: '',
    hours: '',
    minutes: '',
    seconds: '',
    routeType: 'ASPHALT',
    notes: '',
  }
}

export function runToFormValues(run: Run): RunFormValues {
  return {
    date: run.date,
    locationId: String(run.location.id),
    distanceKm: String(run.distanceKm),
    ...secondsToParts(run.durationSeconds),
    routeType: run.routeType,
    notes: run.notes ?? '',
  }
}

/** Validação de preenchimento para feedback imediato; as regras de negócio completas ficam no backend. */
export function buildRunPayload(values: RunFormValues): { payload: RunPayload | null; errors: RunFormErrors } {
  const errors: RunFormErrors = {}
  const distanceKm = parseDistance(values.distanceKm)
  const durationSeconds = durationToSeconds(values)

  if (!values.date) errors.date = 'Informe a data da corrida'
  else if (values.date > todayISO()) errors.date = 'A data não pode estar no futuro'

  if (!values.locationId) errors.locationId = 'Selecione o local'

  if (distanceKm === null) errors.distanceKm = 'Informe a distância em km (ex.: 5,2)'
  else if (distanceKm <= 0) errors.distanceKm = 'A distância deve ser maior que zero'

  if (durationSeconds === null) errors.duration = 'Use números inteiros; minutos e segundos de 0 a 59'
  else if (durationSeconds <= 0) errors.duration = 'A duração deve ser maior que zero'

  if (Object.keys(errors).length > 0 || distanceKm === null || durationSeconds === null) {
    return { payload: null, errors }
  }

  const notes = values.notes.trim()
  return {
    errors,
    payload: {
      date: values.date,
      locationId: Number(values.locationId),
      distanceKm,
      durationSeconds,
      routeType: values.routeType,
      notes: notes === '' ? null : notes,
    },
  }
}

/** Prévia do pace enquanto o usuário digita (o valor oficial é calculado pelo backend). */
export function previewPace(values: RunFormValues): string | null {
  const distanceKm = parseDistance(values.distanceKm)
  const durationSeconds = durationToSeconds(values)
  if (!distanceKm || distanceKm <= 0 || !durationSeconds || durationSeconds <= 0) return null
  return formatPace(durationSeconds / distanceKm)
}
