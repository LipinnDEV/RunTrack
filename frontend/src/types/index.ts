export type RouteType = 'ASPHALT' | 'TRACK' | 'TREADMILL' | 'OTHER'

export interface RunLocation {
  id: number
  name: string
}

export interface UserProfile {
  id: number
  name: string
}

export interface Run {
  id: number
  date: string
  location: RunLocation
  distanceKm: number
  durationSeconds: number
  paceSecondsPerKm: number
  routeType: RouteType
  notes: string | null
  createdAt: string
  updatedAt: string
}

export interface RunPayload {
  date: string
  locationId: number
  distanceKm: number
  durationSeconds: number
  routeType: RouteType
  notes: string | null
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export type SortDirection = 'asc' | 'desc'

export interface RunFilters {
  search: string
  locationId: string
  from: string
  to: string
  direction: SortDirection
  page: number
}

export interface FieldError {
  field: string
  message: string
}

export interface StatsSummary {
  runCount: number
  totalDistanceKm: number
  totalDurationSeconds: number
  averagePaceSecondsPerKm: number | null
  averageDistanceKm: number | null
  longestRunKm: number | null
}

export interface PeriodStats {
  periodStart: string
  runCount: number
  distanceKm: number
  durationSeconds: number
  averagePaceSecondsPerKm: number | null
}

export interface PacePoint {
  runId: number
  date: string
  paceSecondsPerKm: number
  distanceKm: number
}

export interface Dashboard {
  summary: StatsSummary
  recentRuns: Run[]
  weekly: PeriodStats[]
  monthly: PeriodStats[]
  paceEvolution: PacePoint[]
}

export type GoalType = 'WEEKLY_DISTANCE_KM' | 'WEEKLY_RUNS' | 'MONTHLY_DISTANCE_KM' | 'MONTHLY_RUNS'

export interface Goal {
  type: GoalType
  target: number
  current: number
  percent: number
  periodStart: string
  periodEnd: string
}

export type WeekDay = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY'

export interface Preferences {
  weekStartsOn: WeekDay
  runDays: WeekDay[]
  showHabitualDays: boolean
  defaultLocationId: number | null
}
