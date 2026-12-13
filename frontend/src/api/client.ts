import type { ApiErrorBody, ApiErrorCode } from './types'

const BASE = import.meta.env.VITE_API_URL ?? '/api'

export type ApiQuery = Record<string, string | number | boolean | null | undefined>

export class ApiError extends Error {
  readonly status: number
  readonly code: ApiErrorCode | 'network_error' | 'unknown'
  readonly field?: string

  constructor(status: number, body?: ApiErrorBody) {
    super(body?.error.message ?? `Request failed with status ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.code = body?.error.code ?? 'unknown'
    this.field = body?.error.field
  }
}

function buildUrl(path: string, query?: ApiQuery) {
  const origin = typeof window === 'undefined' ? 'http://localhost' : window.location.origin
  const url = new URL(`${BASE}${path}`, origin)
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === null || value === undefined || value === '') continue
      url.searchParams.set(key, String(value))
    }
  }
  return url.toString()
}

export async function apiGet<T>(
  path: string,
  options: { query?: ApiQuery; signal?: AbortSignal } = {},
): Promise<T> {
  let response: Response
  try {
    response = await fetch(buildUrl(path, options.query), {
      signal: options.signal,
      headers: { Accept: 'application/json' },
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(0, undefined)
  }

  if (!response.ok) {
    let body: ApiErrorBody | undefined
    try {
      body = (await response.json()) as ApiErrorBody
    } catch {
      body = undefined
    }
    throw new ApiError(response.status, body)
  }

  return (await response.json()) as T
}
