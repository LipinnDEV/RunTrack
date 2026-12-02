import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Gauge } from 'lucide-react'
import { ApiError, getErrorMessage } from '../../services/api'
import type { RunLocation, RunPayload } from '../../types'
import { todayISO } from '../../utils/format'
import { routeTypeLabels, routeTypeOptions } from '../../utils/labels'
import { buildRunPayload, previewPace } from '../../utils/runForm'
import type { RunFormErrors, RunFormField, RunFormValues } from '../../utils/runForm'
import { Button, buttonStyles } from '../ui/Button'
import { Field } from '../ui/Field'
import { inputStyles } from '../ui/styles'
import { useToast } from '../ui/Toast'

interface RunFormProps {
  initialValues: RunFormValues
  locations: RunLocation[]
  submitLabel: string
  onSubmit: (payload: RunPayload) => Promise<void>
}

const NOTES_LIMIT = 1000

function serverFieldToFormField(field: string): RunFormField | null {
  switch (field) {
    case 'date':
    case 'locationId':
    case 'distanceKm':
    case 'routeType':
    case 'notes':
      return field
    case 'durationSeconds':
      return 'duration'
    default:
      return null
  }
}

export function RunForm({ initialValues, locations, submitLabel, onSubmit }: RunFormProps) {
  const toast = useToast()
  const [values, setValues] = useState<RunFormValues>(initialValues)
  const [errors, setErrors] = useState<RunFormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  const pace = previewPace(values)

  function setField<K extends keyof RunFormValues>(key: K, value: RunFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const { payload, errors: clientErrors } = buildRunPayload(values)
    setErrors(clientErrors)
    if (!payload) return

    setSubmitting(true)
    try {
      await onSubmit(payload)
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors.length > 0) {
        const serverErrors: RunFormErrors = {}
        for (const { field, message } of error.fieldErrors) {
          const key = serverFieldToFormField(field)
          if (key) serverErrors[key] = message
        }
        setErrors(serverErrors)
      }
      toast.error(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="animate-fade-up mx-auto max-w-2xl space-y-5 rounded-2xl border border-line bg-surface p-5 sm:p-6"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Data" htmlFor="run-date" error={errors.date}>
          <input
            id="run-date"
            type="date"
            value={values.date}
            max={todayISO()}
            onChange={(event) => setField('date', event.target.value)}
            className={inputStyles(Boolean(errors.date))}
          />
        </Field>

        <Field label="Local" htmlFor="run-location" error={errors.locationId}>
          <select
            id="run-location"
            value={values.locationId}
            onChange={(event) => setField('locationId', event.target.value)}
            className={inputStyles(Boolean(errors.locationId))}
          >
            <option value="" disabled>
              Selecione…
            </option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Distância (km)" htmlFor="run-distance" error={errors.distanceKm}>
          <input
            id="run-distance"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="5,00"
            value={values.distanceKm}
            onChange={(event) => setField('distanceKm', event.target.value)}
            className={inputStyles(Boolean(errors.distanceKm))}
          />
        </Field>

        <Field label="Duração" htmlFor="run-hours" error={errors.duration}>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['hours', 'h', 'run-hours'],
                ['minutes', 'min', 'run-minutes'],
                ['seconds', 's', 'run-seconds'],
              ] as const
            ).map(([key, unit, id]) => (
              <div key={key} className="relative">
                <input
                  id={id}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  placeholder="0"
                  aria-label={unit === 'h' ? 'Horas' : unit === 'min' ? 'Minutos' : 'Segundos'}
                  value={values[key]}
                  onChange={(event) => setField(key, event.target.value)}
                  className={`${inputStyles(Boolean(errors.duration))} pr-9 tabular-nums`}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-faint">
                  {unit}
                </span>
              </div>
            ))}
          </div>
        </Field>
      </div>

      <div
        aria-live="polite"
        className="flex items-center gap-3 rounded-xl border border-line bg-raised px-4 py-3"
      >
        <Gauge size={18} className="text-accent" aria-hidden="true" />
        <span className="text-sm text-ink-soft">Pace calculado</span>
        <span className="ml-auto text-lg font-semibold tabular-nums text-accent">
          {pace ?? '—'}
          {pace && <span className="ml-1 text-xs font-normal text-ink-soft">min/km</span>}
        </span>
      </div>

      <fieldset>
        <legend className="mb-1.5 text-xs font-medium uppercase tracking-wide text-ink-soft">Tipo de percurso</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {routeTypeOptions.map((option) => (
            <label key={option} className="cursor-pointer">
              <input
                type="radio"
                name="routeType"
                value={option}
                checked={values.routeType === option}
                onChange={() => setField('routeType', option)}
                className="peer sr-only"
              />
              <span className="block rounded-lg border border-line-strong bg-raised px-3 py-2 text-center text-sm text-ink-soft transition-colors peer-checked:border-accent peer-checked:bg-accent/10 peer-checked:text-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                {routeTypeLabels[option]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Field label="Observações" htmlFor="run-notes" error={errors.notes}>
        <textarea
          id="run-notes"
          rows={3}
          maxLength={NOTES_LIMIT}
          placeholder="Como foi o treino? (opcional)"
          value={values.notes}
          onChange={(event) => setField('notes', event.target.value)}
          className={`${inputStyles(Boolean(errors.notes))} resize-y`}
        />
        <p className="mt-1 text-right text-xs text-ink-faint">
          {values.notes.length}/{NOTES_LIMIT}
        </p>
      </Field>

      <div className="flex justify-end gap-2 border-t border-line pt-5">
        <Link to="/corridas" className={buttonStyles('ghost')}>
          Cancelar
        </Link>
        <Button type="submit" loading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
