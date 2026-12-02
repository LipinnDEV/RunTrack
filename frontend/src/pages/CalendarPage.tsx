import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { CalendarGrid } from '../components/calendar/CalendarGrid'
import { DayPanel } from '../components/calendar/DayPanel'
import { Button } from '../components/ui/Button'
import { ErrorState } from '../components/ui/Feedback'
import { useAppData } from '../context/AppDataContext'
import { useCalendarMonth } from '../hooks/useApi'
import { buildMonthGrid, groupRunsByDate } from '../utils/calendar'
import { capitalizeFirst, formatDistance, parseISODate, todayISO } from '../utils/format'
import { firstDayIndex, weekDayOfDate } from '../utils/labels'

const monthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })

export default function CalendarPage() {
  const { preferences } = useAppData()
  const firstDay = firstDayIndex(preferences.weekStartsOn)
  const today = todayISO()

  const [cursor, setCursor] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), monthIndex: now.getMonth() }
  })
  const [selected, setSelected] = useState<string | null>(today)

  const month = useCalendarMonth(cursor.year, cursor.monthIndex + 1)
  const runs = month.data
  const runsByDate = useMemo(() => groupRunsByDate(runs ?? []), [runs])
  const cells = useMemo(() => buildMonthGrid(cursor.year, cursor.monthIndex, firstDay), [cursor, firstDay])
  const habitualDays = useMemo(
    () => new Set(preferences.showHabitualDays ? preferences.runDays : []),
    [preferences.showHabitualDays, preferences.runDays],
  )

  const monthRuns = runs ?? []
  const totalKm = monthRuns.reduce((sum, run) => sum + run.distanceKm, 0)

  function goToMonth(delta: number) {
    const target = new Date(cursor.year, cursor.monthIndex + delta, 1)
    setCursor({ year: target.getFullYear(), monthIndex: target.getMonth() })
    setSelected(null)
  }

  function goToToday() {
    const now = new Date()
    setCursor({ year: now.getFullYear(), monthIndex: now.getMonth() })
    setSelected(today)
  }

  const selectedInMonth = selected !== null && cells.some((cell) => cell.inMonth && cell.iso === selected)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <Button variant="ghost" aria-label="Mês anterior" onClick={() => goToMonth(-1)}>
            <ChevronLeft size={18} aria-hidden="true" />
          </Button>
          <h2 className="min-w-44 text-center text-base font-semibold text-ink">
            {capitalizeFirst(monthFormatter.format(new Date(cursor.year, cursor.monthIndex, 1)))}
          </h2>
          <Button variant="ghost" aria-label="Próximo mês" onClick={() => goToMonth(1)}>
            <ChevronRight size={18} aria-hidden="true" />
          </Button>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-sm text-ink-soft">
            {monthRuns.length === 0
              ? 'Nenhuma corrida no mês'
              : `${monthRuns.length} ${monthRuns.length === 1 ? 'corrida' : 'corridas'} · ${formatDistance(totalKm)}`}
          </p>
          <Button variant="secondary" onClick={goToToday}>
            Hoje
          </Button>
        </div>
      </div>

      {month.error ? (
        <ErrorState message={month.error} onRetry={month.reload} />
      ) : (
        <CalendarGrid
          cells={cells}
          runsByDate={runsByDate}
          habitualDays={habitualDays}
          selected={selected}
          today={today}
          firstDay={firstDay}
          loading={month.loading}
          onSelect={setSelected}
        />
      )}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-ink-faint">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-3 rounded border border-accent/40 bg-accent/10" />
          Corrida registrada (distância em km)
        </span>
        {preferences.showHabitualDays && (
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="size-1.5 rounded-full border border-ink-faint" />
            Dia habitual de corrida (referência, não conta como treino)
          </span>
        )}
      </div>

      {selected && selectedInMonth && (
        <DayPanel
          date={selected}
          runs={runsByDate.get(selected) ?? []}
          habitual={habitualDays.has(weekDayOfDate(parseISODate(selected)))}
          isFuture={selected > today}
        />
      )}
    </div>
  )
}
