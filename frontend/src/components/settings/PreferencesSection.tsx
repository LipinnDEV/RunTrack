import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useAppData } from '../../context/AppDataContext'
import { useLocations } from '../../hooks/useApi'
import { getErrorMessage } from '../../services/api'
import { preferencesService } from '../../services/referenceService'
import type { Preferences, WeekDay } from '../../types'
import { cn } from '../../utils/cn'
import { WEEK_DAYS, weekDayLabels } from '../../utils/labels'
import { Button } from '../ui/Button'
import { Field } from '../ui/Field'
import { inputStyles } from '../ui/styles'
import { useToast } from '../ui/Toast'
import { SettingsCard } from './SettingsCard'

export function PreferencesSection() {
  const { preferences, setPreferences, ready } = useAppData()
  const locations = useLocations()
  const toast = useToast()
  const [draft, setDraft] = useState<Preferences>(preferences)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setDraft(preferences)
  }, [preferences])

  function toggleDay(day: WeekDay) {
    const selected = draft.runDays.includes(day)
    const runDays = WEEK_DAYS.filter((candidate) => (candidate === day ? !selected : draft.runDays.includes(candidate)))
    setDraft({ ...draft, runDays })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    try {
      setPreferences(await preferencesService.update(draft))
      toast.success('Preferências salvas')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <SettingsCard
      title="Preferências"
      description="Os dias habituais são só uma referência no calendário: não contam como treinos realizados."
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-6">
        <fieldset>
          <legend className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-soft">A semana começa na</legend>
          <div className="flex gap-2">
            {(['MONDAY', 'SUNDAY'] as const).map((day) => (
              <label key={day} className="cursor-pointer">
                <input
                  type="radio"
                  name="weekStartsOn"
                  value={day}
                  checked={draft.weekStartsOn === day}
                  onChange={() => setDraft({ ...draft, weekStartsOn: day })}
                  className="peer sr-only"
                />
                <span className="block rounded-lg border border-line-strong bg-raised px-4 py-2 text-sm text-ink-soft transition-colors peer-checked:border-accent peer-checked:bg-accent/10 peer-checked:text-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                  {day === 'MONDAY' ? 'Segunda-feira' : 'Domingo'}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-soft">Dias habituais de corrida</legend>
          <div className="flex flex-wrap gap-2">
            {WEEK_DAYS.map((day) => {
              const active = draft.runDays.includes(day)
              return (
                <button
                  key={day}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleDay(day)}
                  className={cn(
                    'cursor-pointer rounded-lg border px-3 py-2 text-sm transition-colors',
                    active
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-line-strong bg-raised text-ink-soft hover:text-ink',
                  )}
                >
                  {weekDayLabels[day]}
                </button>
              )
            })}
          </div>
        </fieldset>

        <label className="flex cursor-pointer items-center gap-3 text-sm text-ink">
          <input
            type="checkbox"
            checked={draft.showHabitualDays}
            onChange={(event) => setDraft({ ...draft, showHabitualDays: event.target.checked })}
            className="size-4 accent-accent"
          />
          Mostrar os dias habituais no calendário
        </label>

        <Field label="Local padrão ao registrar uma corrida" htmlFor="pref-location">
          <select
            id="pref-location"
            value={draft.defaultLocationId ?? ''}
            onChange={(event) =>
              setDraft({ ...draft, defaultLocationId: event.target.value === '' ? null : Number(event.target.value) })
            }
            className={inputStyles()}
          >
            <option value="">Primeiro da lista</option>
            {(locations.data ?? []).map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>
        </Field>

        <div className="flex justify-end">
          <Button type="submit" loading={saving} disabled={!ready}>
            Salvar preferências
          </Button>
        </div>
      </form>
    </SettingsCard>
  )
}
