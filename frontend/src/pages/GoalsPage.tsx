import { useState } from 'react'
import { GoalCard } from '../components/goals/GoalCard'
import { GoalFormModal } from '../components/goals/GoalFormModal'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { ErrorState, LoadingBlock } from '../components/ui/Feedback'
import { useToast } from '../components/ui/Toast'
import { useGoals } from '../hooks/useApi'
import { getErrorMessage } from '../services/api'
import { goalService } from '../services/goalService'
import type { GoalType } from '../types'
import { GOAL_TYPES, goalLabels } from '../utils/labels'

export default function GoalsPage() {
  const goals = useGoals()
  const toast = useToast()
  const [editing, setEditing] = useState<GoalType | null>(null)
  const [removing, setRemoving] = useState<GoalType | null>(null)
  const [busy, setBusy] = useState(false)

  if (goals.error) return <ErrorState message={goals.error} onRetry={goals.reload} />
  if (!goals.data) return <LoadingBlock label="Carregando metas…" />

  const byType = new Map(goals.data.map((goal) => [goal.type, goal]))

  async function confirmRemove() {
    if (!removing) return
    setBusy(true)
    try {
      await goalService.remove(removing)
      setRemoving(null)
      toast.success('Meta removida')
      goals.reload()
    } catch (error) {
      setRemoving(null)
      toast.error(getErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <p className="max-w-2xl text-sm text-ink-soft">
        Defina objetivos para acompanhar sua rotina. As metas são opcionais, ficam só para você e podem ser alteradas ou
        removidas quando quiser.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        {GOAL_TYPES.map((type) => (
          <GoalCard key={type} type={type} goal={byType.get(type)} onEdit={setEditing} onRemove={setRemoving} />
        ))}
      </div>

      {editing && (
        <GoalFormModal
          type={editing}
          initialTarget={byType.get(editing)?.target}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            toast.success('Meta salva')
            goals.reload()
          }}
        />
      )}

      {removing && (
        <ConfirmDialog
          title="Remover meta?"
          confirmLabel="Remover"
          busy={busy}
          onConfirm={confirmRemove}
          onCancel={() => setRemoving(null)}
        >
          A meta “{goalLabels[removing].title}” será removida. Suas corridas não são afetadas.
        </ConfirmDialog>
      )}
    </div>
  )
}
