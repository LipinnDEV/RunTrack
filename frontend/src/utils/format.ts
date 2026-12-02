const dateFormatter = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
const weekdayFormatter = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' })
const longDateFormatter = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
const distanceFormatter = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** Pace em segundos/km -> "M:SS". Arredonda antes de separar, evitando resultados como "5:60". */
export function formatPace(secondsPerKm: number): string {
  const total = Math.round(secondsPerKm)
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

/** Duração em segundos -> "MM:SS" ou "H:MM:SS". */
export function formatDuration(totalSeconds: number): string {
  const total = Math.round(totalSeconds)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${minutes}:${ss}`
}

export function formatDistance(km: number): string {
  return `${distanceFormatter.format(km)} km`
}

/** Interpreta "AAAA-MM-DD" como data local (new Date(iso) usaria UTC e poderia mostrar o dia anterior). */
export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function todayISO(): string {
  return toISODate(new Date())
}

export function formatDate(iso: string): string {
  return dateFormatter.format(parseISODate(iso))
}

export function formatWeekday(iso: string): string {
  return weekdayFormatter.format(parseISODate(iso))
}

export function formatLongDate(iso: string): string {
  return longDateFormatter.format(parseISODate(iso))
}

export function formatDateTime(isoInstant: string): string {
  return new Date(isoInstant).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

/** Duração total para indicadores: "12 h 34 min" ou "45 min". */
export function formatDurationLong(totalSeconds: number): string {
  const totalMinutes = Math.round(totalSeconds / 60)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return hours > 0 ? `${hours} h ${String(minutes).padStart(2, '0')} min` : `${minutes} min`
}

const MONTH_ABBREVIATIONS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

/** "AAAA-MM-DD" -> "DD/MM" (rótulo curto de gráficos). */
export function formatDayMonth(iso: string): string {
  const date = parseISODate(iso)
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}`
}

/** "AAAA-MM-DD" -> "nov/26". */
export function formatMonthLabel(iso: string): string {
  const date = parseISODate(iso)
  return `${MONTH_ABBREVIATIONS[date.getMonth()]}/${String(date.getFullYear()).slice(2)}`
}

export function capitalizeFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Distância curta para células do calendário: "7,0". */
export function formatKm(km: number): string {
  return km.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}
