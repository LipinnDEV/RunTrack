import type { Run, WeekDay } from '../../types'
import { cn } from '../../utils/cn'
import type { CalendarCell } from '../../utils/calendar'
import { formatDate, formatKm, parseISODate } from '../../utils/format'
import { weekDayOfDate, weekDayOrder, weekDayShortLabels } from '../../utils/labels'

interface CalendarGridProps {
  cells: CalendarCell[]
  runsByDate: Map<string, Run[]>
  habitualDays: ReadonlySet<WeekDay>
  selected: string | null
  today: string
  firstDay: 0 | 1
  loading: boolean
  onSelect: (iso: string) => void
}

export function CalendarGrid({ cells, runsByDate, habitualDays, selected, today, firstDay, loading, onSelect }: CalendarGridProps) {
  return (
    <div className={cn('transition-opacity', loading && 'opacity-60')}>
      <div className="mb-1 grid grid-cols-7 gap-1 text-center text-xs font-medium uppercase tracking-wide text-ink-faint">
        {weekDayOrder(firstDay).map((day) => (
          <div key={day} className="py-1">
            {weekDayShortLabels[day]}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          const runs = cell.inMonth ? (runsByDate.get(cell.iso) ?? []) : []
          const totalKm = runs.reduce((sum, run) => sum + run.distanceKm, 0)
          const habitual = cell.inMonth && habitualDays.has(weekDayOfDate(parseISODate(cell.iso)))
          const isSelected = selected === cell.iso
          const label = [
            formatDate(cell.iso),
            runs.length > 0 ? `${runs.length} ${runs.length === 1 ? 'corrida' : 'corridas'}, ${formatKm(totalKm)} km` : null,
            habitual ? 'dia habitual de corrida' : null,
          ]
            .filter(Boolean)
            .join(', ')

          return (
            <button
              key={cell.iso}
              type="button"
              disabled={!cell.inMonth}
              aria-label={label}
              aria-pressed={isSelected}
              onClick={() => onSelect(cell.iso)}
              className={cn(
                'relative flex h-14 cursor-pointer flex-col items-start rounded-lg border p-1.5 text-left text-sm transition-colors sm:h-20 sm:p-2',
                'disabled:cursor-default',
                cell.inMonth ? 'border-line bg-surface text-ink hover:bg-raised' : 'border-transparent text-ink-faint/40',
                runs.length > 0 && 'border-accent/40 bg-accent/10 hover:bg-accent/15',
                isSelected && 'ring-2 ring-accent',
              )}
            >
              <span className={cn(cell.iso === today && 'font-semibold text-accent')}>{cell.day}</span>
              {runs.length > 0 && (
                <span className="mt-auto text-[11px] font-medium tabular-nums text-accent sm:text-xs">{formatKm(totalKm)}</span>
              )}
              {habitual && runs.length === 0 && (
                <span aria-hidden="true" className="absolute bottom-1.5 right-1.5 size-1.5 rounded-full border border-ink-faint" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
