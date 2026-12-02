import { useNavigate, useSearchParams } from 'react-router-dom'
import { RunForm } from '../components/runs/RunForm'
import { ErrorState, LoadingBlock } from '../components/ui/Feedback'
import { useToast } from '../components/ui/Toast'
import { useAppData } from '../context/AppDataContext'
import { useLocations } from '../hooks/useApi'
import { runService } from '../services/runService'
import type { RunPayload } from '../types'
import { emptyFormValues } from '../utils/runForm'

export default function NewRunPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const [searchParams] = useSearchParams()
  const { preferences, ready } = useAppData()
  const locations = useLocations()

  if (locations.error) return <ErrorState message={locations.error} onRetry={locations.reload} backTo="/corridas" />
  if (!locations.data || !ready) return <LoadingBlock label="Carregando…" />

  async function handleSubmit(payload: RunPayload) {
    await runService.create(payload)
    toast.success('Corrida registrada!')
    navigate('/corridas')
  }

  return (
    <RunForm
      initialValues={emptyFormValues(locations.data, {
        defaultLocationId: preferences.defaultLocationId,
        date: searchParams.get('date'),
      })}
      locations={locations.data}
      submitLabel="Registrar corrida"
      onSubmit={handleSubmit}
    />
  )
}
