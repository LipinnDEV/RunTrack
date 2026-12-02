import { Link } from 'react-router-dom'
import type { Run } from '../../types'
import {
  capitalizeFirst,
  formatDate,
  formatDistance,
  formatDuration,
  formatPace,
  formatWeekday,
} from '../../utils/format'
import { routeTypeLabels } from '../../utils/labels'

export function RecentRuns({ runs }: { runs: Run[] }) {
  return (
    <section className="animate-fade-up rounded-xl border border-line bg-surface p-4 sm:p-5">
      <div className="mb-1 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">Últimas corridas</h2>
        <Link to="/corridas" className="text-xs font-medium text-accent hover:underline">
          Ver todas
        </Link>
      </div>
      <ul className="divide-y divide-line">
        {runs.map((run) => (
          <li key={run.id} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <div className="text-sm font-medium text-ink">
                {formatDate(run.date)}
                <span className="ml-2 font-normal text-ink-faint">{capitalizeFirst(formatWeekday(run.date))}</span>
              </div>
              <div className="truncate text-xs text-ink-soft">
                {run.location.name} · {routeTypeLabels[run.routeType]}
              </div>
            </div>
            <div className="shrink-0 text-right tabular-nums">
              <div className="text-sm text-ink">
                {formatDistance(run.distanceKm)} · {formatDuration(run.durationSeconds)}
              </div>
              <div className="text-xs font-medium text-accent">{formatPace(run.paceSecondsPerKm)} /km</div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
