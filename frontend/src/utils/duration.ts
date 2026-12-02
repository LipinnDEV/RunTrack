export interface DurationParts {
  hours: string
  minutes: string
  seconds: string
}

/** Converte "5,2" ou "5.2" em número; retorna null se vazio ou inválido. Limita a 3 casas (escala do banco). */
export function parseDistance(value: string): number | null {
  const normalized = value.trim().replace(',', '.')
  if (normalized === '') return null
  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? Math.round(parsed * 1000) / 1000 : null
}

/** Campos vazios valem 0. Retorna null se algum campo não for inteiro >= 0 ou se min/seg passarem de 59. */
export function durationToSeconds(parts: DurationParts): number | null {
  const [hours, minutes, seconds] = [parts.hours, parts.minutes, parts.seconds].map((part) =>
    part.trim() === '' ? 0 : Number(part),
  )
  const valid = [hours, minutes, seconds].every((value) => Number.isInteger(value) && value >= 0)
  if (!valid || minutes > 59 || seconds > 59) return null
  return hours * 3600 + minutes * 60 + seconds
}

export function secondsToParts(totalSeconds: number): DurationParts {
  return {
    hours: String(Math.floor(totalSeconds / 3600)),
    minutes: String(Math.floor((totalSeconds % 3600) / 60)),
    seconds: String(totalSeconds % 60),
  }
}
