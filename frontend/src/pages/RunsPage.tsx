import { useCallback, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Footprints, Plus, SearchX } from 'lucide-react'
import { Pagination } from '../components/runs/Pagination'
import { RunDetailModal } from '../components/runs/RunDetailModal'
import { RunFiltersBar } from '../components/runs/RunFiltersBar'
import { RunTable } from '../components/runs/RunTable'
import { Button, buttonStyles } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState, ErrorState } from '../components/ui/Feedback'
import { useToast } from '../components/ui/Toast'
import { useLocations, useRuns } from '../hooks/useApi'
import { getErrorMessage } from '../services/api'
import { runService } from '../services/runService'
import type { Run, RunFilters } from '../types'
import { formatDate, formatDistance } from '../utils/format'
import { defaultFilters, filtersFromParams, filtersToParams, hasActiveFilters } from '../utils/runFilters'

function countLabel(total: number, filtered: boolean): string {
  if (total === 0) return filtered ? 'Nenhuma corrida encontrada' : 'Nenhuma corrida registrada'
  const noun = total === 1 ? 'corrida' : 'corridas'
  const state = filtered ? (total === 1 ? 'encontrada' : 'encontradas') : total === 1 ? 'registrada' : 'registradas'
  return `${total} ${noun} ${state}`
}

export default function RunsPage() {
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => filtersFromParams(searchParams), [searchParams])
  const filtered = hasActiveFilters(filters)
  const runs = useRuns(filters)
  const locations = useLocations()

  const [selectedRun, setSelectedRun] = useState<Run | null>(null)
  const [runToDelete, setRunToDelete] = useState<Run | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [filterBarKey, setFilterBarKey] = useState(0)

  const updateFilters = useCallback(
    (patch: Partial<RunFilters>) => {
      const next: RunFilters = { ...filters, page: 0, ...patch }
      setSearchParams(filtersToParams(next), { replace: !('page' in patch) })
    },
    [filters, setSearchParams],
  )

  const clearFilters = useCallback(() => {
    setFilterBarKey((key) => key + 1)
    setSearchParams(filtersToParams({ ...defaultFilters, direction: filters.direction }), { replace: true })
  }, [filters.direction, setSearchParams])

  async function confirmDelete() {
    if (!runToDelete) return
    setDeleting(true)
    try {
      await runService.remove(runToDelete.id)
      setRunToDelete(null)
      toast.success('Corrida excluída')
      const wasLastOnPage = runs.data?.content.length === 1 && filters.page > 0
      if (wasLastOnPage) updateFilters({ page: filters.page - 1 })
      else runs.reload()
    } catch (error) {
      setRunToDelete(null)
      toast.error(getErrorMessage(error))
    } finally {
      setDeleting(false)
    }
  }

  const data = runs.data
  const firstLoad = runs.loading && !data
  const isEmptyHistory = Boolean(data) && data?.totalElements === 0 && !filtered

  let content
  if (runs.error) {
    content = <ErrorState message={runs.error} onRetry={runs.reload} />
  } else if (firstLoad) {
    content = (
      <div className="space-y-3" aria-busy="true">
        {[0, 1, 2, 3, 4].map((item) => (
          <div key={item} className="h-14 animate-pulse rounded-xl bg-surface" />
        ))}
      </div>
    )
  } else if (isEmptyHistory) {
    content = (
      <EmptyState
        icon={Footprints}
        title="Registre sua primeira corrida"
        description="Seu histórico, pace e estatísticas aparecem aqui assim que você cadastrar a primeira atividade."
        action={
          <Link to="/corridas/nova" className={buttonStyles('primary')}>
            <Plus size={16} aria-hidden="true" />
            Registrar corrida
          </Link>
        }
      />
    )
  } else if (data && data.totalElements === 0) {
    content = (
      <EmptyState
        icon={SearchX}
        title="Nenhuma corrida encontrada"
        description="Ajuste ou limpe os filtros para ver mais resultados."
        action={<Button variant="secondary" onClick={clearFilters}>Limpar filtros</Button>}
      />
    )
  } else if (data) {
    content = (
      <div className={runs.loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
        <RunTable
          runs={data.content}
          direction={filters.direction}
          onToggleDirection={() => updateFilters({ direction: filters.direction === 'desc' ? 'asc' : 'desc' })}
          onView={setSelectedRun}
          onDelete={setRunToDelete}
        />
        <Pagination page={data.page} totalPages={data.totalPages} onChange={(page) => updateFilters({ page })} />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">{data ? countLabel(data.totalElements, filtered) : ' '}</p>
        <Link to="/corridas/nova" className={buttonStyles('primary')}>
          <Plus size={16} aria-hidden="true" />
          Nova corrida
        </Link>
      </div>

      {!isEmptyHistory && !firstLoad && (
        <RunFiltersBar
          key={filterBarKey}
          filters={filters}
          locations={locations.data ?? []}
          active={filtered}
          onChange={updateFilters}
          onClear={clearFilters}
        />
      )}

      {content}

      {selectedRun && (
        <RunDetailModal
          run={selectedRun}
          onClose={() => setSelectedRun(null)}
          onDelete={(run) => {
            setSelectedRun(null)
            setRunToDelete(run)
          }}
        />
      )}

      {runToDelete && (
        <ConfirmDialog
          title="Excluir corrida?"
          confirmLabel="Excluir"
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setRunToDelete(null)}
        >
          Esta ação não pode ser desfeita. Corrida de {formatDate(runToDelete.date)} —{' '}
          {formatDistance(runToDelete.distanceKm)} em {runToDelete.location.name}.
        </ConfirmDialog>
      )}
    </div>
  )
}
