import type { FieldError } from '../types'

const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '')

export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: FieldError[]

  constructor(message: string, status: number, fieldErrors: FieldError[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
}

interface ProblemBody {
  detail?: string
  fieldErrors?: FieldError[]
}

export async function request<T>(path: string, { method = 'GET', body, signal }: RequestOptions = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers:
        body === undefined
          ? { Accept: 'application/json' }
          : { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiError('Não foi possível conectar ao servidor. Verifique se a API está em execução.', 0)
  }

  if (!response.ok) throw await buildApiError(response)
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

async function buildApiError(response: Response): Promise<ApiError> {
  let problem: ProblemBody | null = null
  try {
    problem = (await response.json()) as ProblemBody
  } catch {
    problem = null
  }

  const fallback =
    response.status >= 500
      ? `O servidor não respondeu como esperado (${response.status}). Verifique se a API está em execução.`
      : `Requisição recusada pelo servidor (${response.status}).`

  return new ApiError(problem?.detail ?? fallback, response.status, problem?.fieldErrors ?? [])
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message
  return 'Ocorreu um erro inesperado.'
}
