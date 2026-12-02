import { Pencil, Trash2 } from 'lucide-react'
import type { Goal, GoalType } from '../../types'
import { cn } from '../../utils/cn'
import { formatDayMonth } from '../../utils/format'
import { formatGoalValue } from '../../utils/goals'
import { goalLabels } from '../../utils/labels'
import { Button } from '../ui/Button'

interface GoalCardProps {
  type: GoalType
  goal: Goal | undefined
  onEdit: (type: GoalType) => void
  onRemove: (type: GoalType) => void
}

const iconButton = 'cursor-pointer rounded-md p-2 text-ink-soft transition-colors hover:bg-line hover:text-ink'

export function GoalCard({ type, goal, onEdit, onRemove }: GoalCardProps) {
  const label = goalLabels[type]
  const reached = goal !== undefined && goal.percent >= 100
  const width = goal ? Math.min(goal.percent, 100) : 0

  return (
    <section className="animate-fade-up rounded-xl border border-line bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-ink">{label.title}</h2>
          <p className="mt-0.5 text-xs text-ink-faint">
            {goal ? `${formatDayMonth(goal.periodStart)} a ${formatDayMonth(goal.periodEnd)}` : `Meta por ${label.period}`}
          </p>
        </div>
        {goal && (
          <div className="flex">
            <button type="button" className={iconButton} aria-label={`Editar meta: ${label.title}`} onClick={() => onEdit(type)}>
              <Pencil size={16} aria-hidden="true" />
            </button>
            <button type="button" className={iconButton} aria-label={`Remover meta: ${label.title}`} onClick={() => onRemove(type)}>
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {goal ? (
        <>
          <div className="mt-4 flex items-baseline justify-between gap-2">
            <span className="text-2xl font-semibold tabular-nums text-ink">{formatGoalValue(type, goal.current)}</span>
            <span className="text-sm text-ink-soft">de {formatGoalValue(type, goal.target)}</span>
          </div>
          <div
            role="progressbar"
            aria-label={`Progresso de ${label.title}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={width}
            className="mt-3 h-2 overflow-hidden rounded-full bg-raised"
          >
            <div
              className={cn('h-full rounded-full transition-all duration-500', reached ? 'bg-ok' : 'bg-accent')}
              style={{ width: `${width}%` }}
            />
          </div>
          <p className={cn('mt-2 text-xs', reached ? 'font-medium text-ok' : 'text-ink-soft')}>
            {reached ? 'Meta atingida!' : `${goal.percent}% · faltam ${formatGoalValue(type, goal.target - goal.current)}`}
          </p>
        </>
      ) : (
        <div className="mt-4">
          <p className="text-sm text-ink-soft">Nenhuma meta definida.</p>
          <Button variant="secondary" className="mt-3" onClick={() => onEdit(type)}>
            Definir meta
          </Button>
        </div>
      )}
    </section>
  )
}
