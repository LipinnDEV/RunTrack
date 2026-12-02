import type { GoalType, RouteType, WeekDay } from '../types'

export const routeTypeLabels: Record<RouteType, string> = {
  ASPHALT: 'Asfalto',
  TRACK: 'Pista',
  TREADMILL: 'Esteira',
  OTHER: 'Outro',
}

export const routeTypeOptions = Object.keys(routeTypeLabels) as RouteType[]

export const WEEK_DAYS: WeekDay[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']

export const weekDayLabels: Record<WeekDay, string> = {
  MONDAY: 'Segunda',
  TUESDAY: 'Terça',
  WEDNESDAY: 'Quarta',
  THURSDAY: 'Quinta',
  FRIDAY: 'Sexta',
  SATURDAY: 'Sábado',
  SUNDAY: 'Domingo',
}

export const weekDayShortLabels: Record<WeekDay, string> = {
  MONDAY: 'Seg',
  TUESDAY: 'Ter',
  WEDNESDAY: 'Qua',
  THURSDAY: 'Qui',
  FRIDAY: 'Sex',
  SATURDAY: 'Sáb',
  SUNDAY: 'Dom',
}

/** 0 = domingo, 1 = segunda: valores aceitos pelos utilitários de período e calendário. */
export function firstDayIndex(weekStartsOn: WeekDay): 0 | 1 {
  return weekStartsOn === 'SUNDAY' ? 0 : 1
}

/** Dias na ordem em que aparecem no calendário, conforme o primeiro dia da semana. */
export function weekDayOrder(firstDay: 0 | 1): WeekDay[] {
  return firstDay === 1 ? WEEK_DAYS : ['SUNDAY', ...WEEK_DAYS.slice(0, 6)]
}

export function weekDayOfDate(date: Date): WeekDay {
  return WEEK_DAYS[(date.getDay() + 6) % 7]
}

export const GOAL_TYPES: GoalType[] = ['WEEKLY_DISTANCE_KM', 'WEEKLY_RUNS', 'MONTHLY_DISTANCE_KM', 'MONTHLY_RUNS']

export const goalLabels: Record<GoalType, { title: string; unit: string; period: string; distance: boolean }> = {
  WEEKLY_DISTANCE_KM: { title: 'Distância semanal', unit: 'km', period: 'semana', distance: true },
  WEEKLY_RUNS: { title: 'Corridas por semana', unit: 'corridas', period: 'semana', distance: false },
  MONTHLY_DISTANCE_KM: { title: 'Distância mensal', unit: 'km', period: 'mês', distance: true },
  MONTHLY_RUNS: { title: 'Corridas por mês', unit: 'corridas', period: 'mês', distance: false },
}
