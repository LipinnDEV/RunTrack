import { Link } from 'react-router-dom'
import { Pencil, Plus } from 'lucide-react'
import type { Run } from '../../types'
import {
  capitalizeFirst,
  formatDistance,
  formatDuration,
  formatLongDate,
  formatPace,
  formatWeekday,
} from '../../utils/format'
import { routeTypeLabels } from '../../utils/labels'
import { buttonStyles } from '../ui/Button'

interface DayPanelProps {
  date: string
  runs: Run[]
  habitual: boolean
  isFuture: boolean
}

export function DayPanel({ date, runs, habitual, isFuture }: DayPanelProps) {
  return (
    <section aria-live="polite" className="animate-fade-up rounded-xl border border-line bg-surface p-4 sm:p-5">
      <h2 className="text-sm font-semibold text-ink">
        {capitalizeFirst(formatWeekday(date))}, {formatLongDate(date)}
      </h2>
      {habitual && <p className="mt-0.5 text-xs text-ink-faint">Dia habitual de corrida (apenas uma referência)</p>}

      {runs.length > 0 ? (
        <ul className="mt-3 divide-y divide-line">
          {runs.map((run) => (
            <li key={run.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-ink">{run.location.name}</div>
                <div className="text-xs text-ink-soft">
                  {routeTypeLabels[run.routeType]} · {formatDuration(run.durationSeconds)}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <div className="text-right tabular-nums">
                  <div className="text-sm text-ink">{formatDistance(run.distanceKm)}</div>
                  <div className="text-xs font-medium text-accent">{formatPace(run.paceSecondsPerKm)} /km</div>
                </div>
                <Link
                  to={`/corridas/${run.id}/editar`}
                  aria-label="Editar corrida"
                  className="rounded-md p-2 text-ink-soft transition-colors hover:bg-line hover:text-ink"
                >
                  <Pencil size={16} aria-hidden="true" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-soft">Nenhuma corrida registrada neste dia.</p>
          {!isFuture && (
            <Link to={`/corridas/nova?date=${date}`} className={buttonStyles('secondary')}>
              <Plus size={16} aria-hidden="true" />
              Registrar corrida neste dia
            </Link>
          )}
        </div>
      )}
    </section>
  )
}
