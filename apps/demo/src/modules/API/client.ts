import { getLocale } from '@/modules/Panel/i18n'

/** Thrown for any non-2xx response. `fields` comes from 422 bodies: `{ errors: { field: message } }`. */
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

export async function request<T>(
  path: string,
  { json, headers, ...init }: RequestInit & { json?: unknown } = {},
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

  if (!res.ok) {
    const body: { message?: string; errors?: Record<string, string> } =
      await res.json().catch(() => ({}))
    throw new ApiError(body.message ?? failed, res.status, body.errors ?? null)
  }
  if (res.headers.get('content-type')?.includes('text/html')) {
    // The app's own index.html, or a login page, where JSON should be.
    console.error(
      `${init.method ?? 'GET'} ${path} answered with an HTML page, not JSON: no mock handler (src/mocks/handlers) and no backend has this path.`,
    )
    throw new ApiError(failed, 502, null)
  }
  // 204 No Content (deletes) has no body.
  return (res.status === 204 ? undefined : res.json()) as Promise<T>
}
