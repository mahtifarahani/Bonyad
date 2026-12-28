import { getLocale } from '@/modules/Panel/i18n'

import { parseErrorBody } from './problemDetails'

/** Thrown for any non-2xx response. `fields` comes from RFC 9457 or 422 validation bodies. */
export class ApiError extends Error {
  status: number
  fields: Record<string, string> | null

  constructor(
    message: string,
    status: number,
    fields: Record<string, string> | null,
  ) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

type Query = Record<string, string | number | boolean | undefined>

export const toSearchParams = (query: Query) =>
  new URLSearchParams(
    Object.entries(query).flatMap(([key, value]) =>
      value === undefined ? [] : [[key, String(value)]],
    ),
  )

/**
 * Optional single-flight token refresh for real backends.
 * Register your refresh call once at startup (`setSessionRefresher`); concurrent 401 responses
 * share one refresh request and retry once when it succeeds.
 */
let refresher: (() => Promise<boolean>) | null = null
let inflightRefresh: Promise<boolean> | null = null

export function setSessionRefresher(fn: (() => Promise<boolean>) | null) {
  refresher = fn
}

function refreshOnce(): Promise<boolean> {
  if (!refresher) return Promise.resolve(false)
  if (!inflightRefresh) {
    inflightRefresh = refresher()
      .catch(() => false)
      .finally(() => {
        inflightRefresh = null
      })
  }
  return inflightRefresh
}

export interface RequestOptions extends RequestInit {
  json?: unknown
  /** `blob` for a file; JSON otherwise. */
  as?: 'blob'
  /** Internal flag to prevent infinite 401 refresh loops. */
  _retried?: boolean
}

export async function request<T>(
  path: string,
  { json, as, headers, _retried, ...init }: RequestOptions = {},
): Promise<T> {
  const locale = getLocale()
  const failed = locale === 'en' ? 'Request failed.' : 'درخواست ناموفق بود.'
  const res = await fetch(path, {
    ...init,
    headers: {
      'accept-language': locale,
      ...(json !== undefined && { 'content-type': 'application/json' }),
      ...headers,
    },
    ...(json !== undefined && { body: JSON.stringify(json) }),
  })

  if (res.status === 401 && !_retried && refresher) {
    const refreshed = await refreshOnce()
    if (refreshed) {
      return request<T>(path, { json, as, headers, ...init, _retried: true })
    }
  }

  if (!res.ok) {
    const body = await res.json().catch(() => null)
    const parsed = parseErrorBody(body, failed)
    throw new ApiError(parsed.message, res.status, parsed.fields)
  }
  if (res.headers.get('content-type')?.includes('text/html')) {
    // The app's own index.html, or a login page, where JSON should be.
    console.error(
      `${init.method ?? 'GET'} ${path} answered with an HTML page, not JSON: no mock handler (src/mocks/handlers) and no backend has this path.`,
    )
    throw new ApiError(failed, 502, null)
  }
  if (as === 'blob') return (await res.blob()) as T
  // 204 No Content (deletes) has no body.
  return (res.status === 204 ? undefined : res.json()) as Promise<T>
}
