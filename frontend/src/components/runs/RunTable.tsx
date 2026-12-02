import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUp, Eye, Pencil, Trash2 } from 'lucide-react'
import type { Run, SortDirection } from '../../types'
import { capitalizeFirst, formatDate, formatDistance, formatDuration, formatPace, formatWeekday } from '../../utils/format'
import { routeTypeLabels } from '../../utils/labels'

interface RunTableProps {
  runs: Run[]
  direction: SortDirection
  onToggleDirection: () => void
  onView: (run: Run) => void
  onDelete: (run: Run) => void
}

const iconButton =
  'inline-flex cursor-pointer rounded-md p-2 text-ink-soft transition-colors hover:bg-line hover:text-ink'

export function RunTable({ runs, direction, onToggleDirection, onView, onDelete }: RunTableProps) {
  const SortIcon = direction === 'desc' ? ArrowDown : ArrowUp

  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border border-line bg-surface md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wide text-ink-faint">
            <tr>
              <th className="px-4 py-3 font-medium">
                <button
                  type="button"
                  onClick={onToggleDirection}
                  aria-label={`Ordenar por data, atualmente ${direction === 'desc' ? 'mais recentes primeiro' : 'mais antigas primeiro'}`}
                  className="inline-flex cursor-pointer items-center gap-1.5 uppercase tracking-wide hover:text-ink"
                >
                  Data
                  <SortIcon size={14} aria-hidden="true" />
                </button>
              </th>
              <th className="px-4 py-3 font-medium">Local</th>
              <th className="px-4 py-3 text-right font-medium">Distância</th>
              <th className="px-4 py-3 text-right font-medium">Duração</th>
              <th className="px-4 py-3 text-right font-medium">Pace</th>
              <th className="px-4 py-3">
                <span className="sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {runs.map((run) => (
              <tr
                key={run.id}
                onClick={() => onView(run)}
                className="cursor-pointer border-b border-line/60 transition-colors last:border-0 hover:bg-raised/60"
              >
                <td className="px-4 py-3">
                  <div className="font-medium text-ink">{formatDate(run.date)}</div>
                  <div className="text-xs text-ink-faint">{capitalizeFirst(formatWeekday(run.date))}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="text-ink">{run.location.name}</div>
                  <div className="text-xs text-ink-faint">{routeTypeLabels[run.routeType]}</div>
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-ink">{formatDistance(run.distanceKm)}</td>
                <td className="px-4 py-3 text-right tabular-nums text-ink">{formatDuration(run.durationSeconds)}</td>
                <td className="px-4 py-3 text-right tabular-nums font-medium text-accent">
                  {formatPace(run.paceSecondsPerKm)}
                  <span className="ml-1 text-xs font-normal text-ink-faint">/km</span>
                </td>
                <td className="px-4 py-3" onClick={(event) => event.stopPropagation()}>
                  <div className="flex justify-end gap-1">
                    <button type="button" className={iconButton} aria-label="Ver detalhes" onClick={() => onView(run)}>
                      <Eye size={16} aria-hidden="true" />
                    </button>
                    <Link to={`/corridas/${run.id}/editar`} className={iconButton} aria-label="Editar corrida">
                      <Pencil size={16} aria-hidden="true" />
                    </Link>
                    <button type="button" className={iconButton} aria-label="Excluir corrida" onClick={() => onDelete(run)}>
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 md:hidden">
        {runs.map((run) => (
          <li key={run.id}>
            <button
              type="button"
              onClick={() => onView(run)}
              className="w-full cursor-pointer rounded-xl border border-line bg-surface p-4 text-left transition-colors hover:bg-raised/60"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-medium text-ink">{formatDate(run.date)}</div>
                  <div className="text-xs text-ink-faint">{capitalizeFirst(formatWeekday(run.date))}</div>
                </div>
                <div className="text-right tabular-nums">
                  <span className="text-lg font-semibold text-accent">{formatPace(run.paceSecondsPerKm)}</span>
                  <span className="ml-1 text-xs text-ink-faint">/km</span>
                </div>
              </div>
              <div className="mt-3 text-sm text-ink-soft">
                {run.location.name} · {routeTypeLabels[run.routeType]}
              </div>
              <div className="mt-1 flex gap-4 text-sm tabular-nums text-ink">
                <span>{formatDistance(run.distanceKm)}</span>
                <span>{formatDuration(run.durationSeconds)}</span>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
