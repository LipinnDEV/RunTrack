import { useState } from 'react'
import type { FormEvent } from 'react'
import { Check, Pencil, Trash2, X } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useLocations } from '../../hooks/useApi'
import { getErrorMessage } from '../../services/api'
import { locationService, preferencesService } from '../../services/referenceService'
import type { RunLocation } from '../../types'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { ErrorState, LoadingBlock } from '../ui/Feedback'
import { inputStyles } from '../ui/styles'
import { useToast } from '../ui/Toast'
import { SettingsCard } from './SettingsCard'

const iconButton = 'cursor-pointer rounded-md p-2 text-ink-soft transition-colors hover:bg-line hover:text-ink'

export function LocationsSection() {
  const locations = useLocations()
  const toast = useToast()
  const { setPreferences } = useAppData()
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editName, setEditName] = useState('')
  const [toDelete, setToDelete] = useState<RunLocation | null>(null)
  const [busy, setBusy] = useState(false)

  async function run(action: () => Promise<void>, successMessage: string) {
    setBusy(true)
    try {
      await action()
      toast.success(successMessage)
      locations.reload()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = newName.trim()
    if (!name) return
    await run(async () => {
      await locationService.create(name)
      setNewName('')
    }, 'Local adicionado')
  }

  async function handleRename(location: RunLocation) {
    const name = editName.trim()
    if (!name) return
    await run(async () => {
      await locationService.rename(location.id, name)
      setEditingId(null)
    }, 'Local renomeado')
  }

  async function handleDelete() {
    if (!toDelete) return
    const target = toDelete
    setToDelete(null)
    await run(async () => {
      await locationService.remove(target.id)
      setPreferences(await preferencesService.get())
    }, 'Local removido')
  }

  return (
    <SettingsCard
      title="Locais habituais"
      description="Os locais aparecem no cadastro e nos filtros. Um local com corridas registradas não pode ser removido."
    >
      {locations.error ? (
        <ErrorState message={locations.error} onRetry={locations.reload} />
      ) : !locations.data ? (
        <LoadingBlock label="Carregando locais…" />
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {locations.data.map((location) => (
            <li key={location.id} className="flex items-center justify-between gap-2 px-4 py-2">
              {editingId === location.id ? (
                <>
                  <input
                    aria-label={`Novo nome para ${location.name}`}
                    value={editName}
                    maxLength={80}
                    autoFocus
                    onChange={(event) => setEditName(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') void handleRename(location)
                      if (event.key === 'Escape') setEditingId(null)
                    }}
                    className={inputStyles()}
                  />
                  <div className="flex shrink-0">
                    <button type="button" className={iconButton} aria-label="Salvar nome" disabled={busy} onClick={() => handleRename(location)}>
                      <Check size={16} aria-hidden="true" />
                    </button>
                    <button type="button" className={iconButton} aria-label="Cancelar edição" onClick={() => setEditingId(null)}>
                      <X size={16} aria-hidden="true" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <span className="truncate text-sm text-ink">{location.name}</span>
                  <div className="flex shrink-0">
                    <button
                      type="button"
                      className={iconButton}
                      aria-label={`Renomear ${location.name}`}
                      onClick={() => {
                        setEditingId(location.id)
                        setEditName(location.name)
                      }}
                    >
                      <Pencil size={16} aria-hidden="true" />
                    </button>
                    <button type="button" className={iconButton} aria-label={`Remover ${location.name}`} onClick={() => setToDelete(location)}>
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <form noValidate onSubmit={handleAdd} className="mt-4 flex gap-2">
        <input
          aria-label="Nome do novo local"
          placeholder="Novo local (ex.: Parque Vila Germânica)"
          value={newName}
          maxLength={80}
          onChange={(event) => setNewName(event.target.value)}
          className={inputStyles()}
        />
        <Button type="submit" variant="secondary" loading={busy} disabled={newName.trim() === ''}>
          Adicionar
        </Button>
      </form>

      {toDelete && (
        <ConfirmDialog
          title="Remover local?"
          confirmLabel="Remover"
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        >
          O local “{toDelete.name}” será removido da lista.
        </ConfirmDialog>
      )}
    </SettingsCard>
  )
}
