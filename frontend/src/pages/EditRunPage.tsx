import { useNavigate, useParams } from 'react-router-dom'
import { RunForm } from '../components/runs/RunForm'
import { ErrorState, LoadingBlock } from '../components/ui/Feedback'
import { useToast } from '../components/ui/Toast'
import { useLocations, useRun } from '../hooks/useApi'
import { runService } from '../services/runService'
import type { RunPayload } from '../types'
import { runToFormValues } from '../utils/runForm'

export default function EditRunPage() {
  const { id } = useParams()
  const runId = Number(id)
  const navigate = useNavigate()
  const toast = useToast()
  const run = useRun(runId)
  const locations = useLocations()

  const error = run.error ?? locations.error
  if (error) {
    return (
      <ErrorState
        message={error}
        backTo="/corridas"
        onRetry={() => {
          run.reload()
          locations.reload()
        }}
      />
    )
  }
  if (!run.data || !locations.data) return <LoadingBlock label="Carregando corrida…" />

  async function handleSubmit(payload: RunPayload) {
    await runService.update(runId, payload)
    toast.success('Corrida atualizada!')
    navigate('/corridas')
  }

  return (
    <RunForm
      initialValues={runToFormValues(run.data)}
      locations={locations.data}
      submitLabel="Salvar alterações"
      onSubmit={handleSubmit}
    />
  )
}
