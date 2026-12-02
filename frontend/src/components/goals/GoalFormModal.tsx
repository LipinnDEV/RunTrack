import { useState } from 'react'
import type { FormEvent } from 'react'
import { getErrorMessage } from '../../services/api'
import { goalService } from '../../services/goalService'
import type { GoalType } from '../../types'
import { parseDistance } from '../../utils/duration'
import { goalLabels } from '../../utils/labels'
import { Button } from '../ui/Button'
import { Field } from '../ui/Field'
import { Modal } from '../ui/Modal'
import { inputStyles } from '../ui/styles'

interface GoalFormModalProps {
  type: GoalType
  initialTarget?: number
  onClose: () => void
  onSaved: () => void
}

export function GoalFormModal({ type, initialTarget, onClose, onSaved }: GoalFormModalProps) {
  const label = goalLabels[type]
  const [value, setValue] = useState(initialTarget === undefined ? '' : String(initialTarget))
  const [error, setError] = useState<string | undefined>()
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const target = parseDistance(value)
    if (target === null || target <= 0) {
      setError('Informe um valor maior que zero')
      return
    }
    if (!label.distance && !Number.isInteger(target)) {
      setError('Use um número inteiro de corridas')
      return
    }

    setSaving(true)
    try {
      await goalService.save(type, target)
      onSaved()
    } catch (saveError) {
      setError(getErrorMessage(saveError))
      setSaving(false)
    }
  }

  return (
    <Modal
      title={label.title}
      size="sm"
      dismissible={!saving}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" form="goal-form" loading={saving}>
            Salvar meta
          </Button>
        </>
      }
    >
      <form id="goal-form" noValidate onSubmit={handleSubmit}>
        <Field
          label={label.distance ? 'Meta (km)' : 'Meta (corridas)'}
          htmlFor="goal-target"
          error={error}
          hint={`Objetivo por ${label.period}. Você pode alterar ou remover quando quiser.`}
        >
          <input
            id="goal-target"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            autoFocus
            placeholder={label.distance ? '15,0' : '3'}
            value={value}
            onChange={(event) => {
              setValue(event.target.value)
              setError(undefined)
            }}
            className={inputStyles(Boolean(error))}
          />
        </Field>
      </form>
    </Modal>
  )
}
