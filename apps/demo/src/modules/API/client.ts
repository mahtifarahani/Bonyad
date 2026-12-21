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

type Query = Record<string, string | number | undefined>

export const toSearchParams = (query: Query) =>
  new URLSearchParams(
    Object.entries(query).flatMap(([key, value]) =>
      value === undefined ? [] : [[key, String(value)]],
    ),
  )

export async function request<T>(
  path: string,
  { json, ...init }: RequestInit & { json?: unknown } = {},
): Promise<T> {
  const res = await fetch(path, {
    ...init,
    ...(json !== undefined && {
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(json),
    }),
  })

  if (!res.ok) {
    const body: { message?: string; errors?: Record<string, string> } =
      await res.json().catch(() => ({}))
    throw new ApiError(
      body.message ?? 'درخواست ناموفق بود.',
      res.status,
      body.errors ?? null,
    )
  }
  // 204 No Content (deletes) has no body.
  return (res.status === 204 ? undefined : res.json()) as Promise<T>
}
