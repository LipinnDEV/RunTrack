import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../services/api'

interface AsyncState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

/** Executa `loader` ao montar e sempre que `deps` mudar, cancelando a requisição anterior. */
export function useAsync<T>(loader: (signal: AbortSignal) => Promise<T>, deps: readonly unknown[]) {
  const [state, setState] = useState<AsyncState<T>>({ data: null, loading: true, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setState((previous) => ({ ...previous, loading: true, error: null }))

    loader(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ data, loading: false, error: null })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setState((previous) => ({ ...previous, loading: false, error: getErrorMessage(error) }))
      })

    return () => controller.abort()
  }, [...deps, attempt])

  const reload = useCallback(() => setAttempt((value) => value + 1), [])

  return { ...state, reload }
}
