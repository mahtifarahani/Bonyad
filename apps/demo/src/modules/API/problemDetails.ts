/**
 * Parsed error response from a real backend: supports both RFC 9457 Problem Details
 * (`application/problem+json`: `{ title, detail, errors }`) and common 422 JSON bodies
 * (`{ message, errors: { field: string | string[] } }`).
 */
export interface ParsedApiError {
  message: string
  fields: Record<string, string> | null
}

interface ProblemInvalidParam {
  field?: unknown
  name?: unknown
  pointer?: unknown
  message?: unknown
  reason?: unknown
  detail?: unknown
}

function fieldNameOf(entry: ProblemInvalidParam): string | null {
  const raw = entry.field ?? entry.name ?? entry.pointer
  if (typeof raw !== 'string') return null
  return toFieldPath(raw) || null
}

/**
 * A server's field path as the form names it: a JSON Pointer (`#/customer/email`, as in RFC 9457,
 * → `customer.email`) and list positions (`items.0.name` → `items[0].name`).
 */
function toFieldPath(raw: string): string {
  return raw
    .trim()
    .replace(/^#?\/+/, '')
    .replaceAll('/', '.')
    .replace(/\.(\d+)(?=\.|$)/g, '[$1]')
}

function fieldMessageOf(entry: ProblemInvalidParam): string | null {
  const raw = entry.message ?? entry.reason ?? entry.detail
  return typeof raw === 'string' && raw.trim() ? raw.trim() : null
}

/** Extracts a flat `{ [field]: message }` map from an object or array of RFC 9457 / 422 errors. */
function extractFields(raw: unknown): Record<string, string> | null {
  if (!raw || typeof raw !== 'object') return null

  const fields: Record<string, string> = {}

  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (!item || typeof item !== 'object') continue
      const name = fieldNameOf(item as ProblemInvalidParam)
      const msg = fieldMessageOf(item as ProblemInvalidParam)
      if (name && msg && !(name in fields)) fields[name] = msg
    }
  } else {
    for (const [key, value] of Object.entries(raw)) {
      if (typeof value === 'string' && value.trim()) {
        fields[toFieldPath(key)] = value.trim()
      } else if (
        Array.isArray(value) &&
        typeof value[0] === 'string' &&
        value[0].trim()
      ) {
        fields[toFieldPath(key)] = value[0].trim()
      }
    }
  }

  return Object.keys(fields).length > 0 ? fields : null
}

/**
 * Parses an error response body into a user-facing message and optional field errors.
 * Reads RFC 9457 (`detail` / `title` / `errors` / `invalid-params`) and `{ message, errors }`.
 */
export function parseErrorBody(
  body: unknown,
  fallback: string,
): ParsedApiError {
  if (!body || typeof body !== 'object') {
    return { message: fallback, fields: null }
  }
  const obj = body as Record<string, unknown>
  const message =
    [obj.detail, obj.message, obj.title].find(
      (value): value is string =>
        typeof value === 'string' && value.trim() !== '',
    ) ?? fallback
  const fields =
    extractFields(obj.errors) ??
    extractFields(obj['invalid-params']) ??
    extractFields(obj.invalidParams)

  return { message, fields }
}
