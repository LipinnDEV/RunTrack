import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useAppData } from '../../context/AppDataContext'
import { getErrorMessage } from '../../services/api'
import { userService } from '../../services/referenceService'
import { Button } from '../ui/Button'
import { Field } from '../ui/Field'
import { inputStyles } from '../ui/styles'
import { useToast } from '../ui/Toast'
import { SettingsCard } from './SettingsCard'

export function ProfileSection() {
  const { user, setUser } = useAppData()
  const toast = useToast()
  const [name, setName] = useState(user?.name ?? '')
  const [error, setError] = useState<string | undefined>()
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (user) setName(user.name)
  }, [user])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Informe seu nome')
      return
    }

    setSaving(true)
    try {
      setUser(await userService.update(trimmed))
      setError(undefined)
      toast.success('Perfil atualizado')
    } catch (saveError) {
      setError(getErrorMessage(saveError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <SettingsCard title="Perfil" description="Seu nome aparece no cabeçalho do RunTrack.">
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <Field label="Nome" htmlFor="profile-name" error={error} className="flex-1">
          <input
            id="profile-name"
            type="text"
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={inputStyles(Boolean(error))}
          />
        </Field>
        <Button type="submit" loading={saving} disabled={!user} className="sm:mt-6">
          Salvar
        </Button>
      </form>
    </SettingsCard>
  )
}
