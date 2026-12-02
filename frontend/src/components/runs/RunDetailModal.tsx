import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import type { Run } from '../../types'
import {
  capitalizeFirst,
  formatDateTime,
  formatDistance,
  formatDuration,
  formatLongDate,
  formatPace,
  formatWeekday,
} from '../../utils/format'
import { routeTypeLabels } from '../../utils/labels'
import { Button, buttonStyles } from '../ui/Button'
import { Modal } from '../ui/Modal'

interface RunDetailModalProps {
  run: Run
  onClose: () => void
  onDelete: (run: Run) => void
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-ink-faint">{label}</dt>
      <dd className="mt-1 text-ink">{children}</dd>
    </div>
  )
}

export function RunDetailModal({ run, onClose, onDelete }: RunDetailModalProps) {
  return (
    <Modal
      title="Detalhes da corrida"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={() => onDelete(run)}>
            Excluir
          </Button>
          <Link to={`/corridas/${run.id}/editar`} className={buttonStyles('primary')}>
            Editar
          </Link>
        </>
      }
    >
      <p className="mb-4 text-sm text-ink-soft">
        {capitalizeFirst(formatWeekday(run.date))}, {formatLongDate(run.date)}
      </p>

      <div className="mb-5 rounded-xl border border-accent/30 bg-accent/5 px-4 py-3">
        <div className="text-xs uppercase tracking-wide text-ink-faint">Pace médio</div>
        <div className="mt-1 text-3xl font-semibold tabular-nums text-accent">
          {formatPace(run.paceSecondsPerKm)}
          <span className="ml-1.5 text-sm font-normal text-ink-soft">min/km</span>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-4 text-sm">
        <Detail label="Distância">{formatDistance(run.distanceKm)}</Detail>
        <Detail label="Duração">{formatDuration(run.durationSeconds)}</Detail>
        <Detail label="Local">{run.location.name}</Detail>
        <Detail label="Percurso">{routeTypeLabels[run.routeType]}</Detail>
        <div className="col-span-2">
          <Detail label="Observações">{run.notes ?? <span className="text-ink-faint">Sem observações</span>}</Detail>
        </div>
        <div className="col-span-2 text-xs text-ink-faint">Registrada em {formatDateTime(run.createdAt)}</div>
      </dl>
    </Modal>
  )
}
