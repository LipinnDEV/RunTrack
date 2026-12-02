import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { preferencesService, userService } from '../services/referenceService'
import type { Preferences, UserProfile } from '../types'

export const defaultPreferences: Preferences = {
  weekStartsOn: 'MONDAY',
  runDays: [],
  showHabitualDays: true,
  defaultLocationId: null,
}

interface AppData {
  user: UserProfile | null
  preferences: Preferences
  /** Verdadeiro quando as duas consultas iniciais terminaram (com sucesso ou não). */
  ready: boolean
  setUser: (user: UserProfile) => void
  setPreferences: (preferences: Preferences) => void
}

const AppDataContext = createContext<AppData | null>(null)

/** Carrega uma vez o usuário e as preferências, usados por várias telas (nome no cabeçalho, semana, calendário). */
export function AppDataProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [preferences, setPreferences] = useState<Preferences | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    Promise.allSettled([
      userService.me(controller.signal).then(setUser),
      preferencesService.get(controller.signal).then(setPreferences),
    ]).then(() => {
      if (!controller.signal.aborted) setReady(true)
    })
    return () => controller.abort()
  }, [])

  const value = useMemo<AppData>(
    () => ({ user, preferences: preferences ?? defaultPreferences, ready, setUser, setPreferences }),
    [user, preferences, ready],
  )

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData(): AppData {
  const context = useContext(AppDataContext)
  if (!context) throw new Error('useAppData deve ser usado dentro de <AppDataProvider>')
  return context
}
