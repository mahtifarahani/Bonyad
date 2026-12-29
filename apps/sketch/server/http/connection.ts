import type { AgentConnection } from '../../shared/protocol.ts'
import type { Context } from 'hono'

import { z } from 'zod'

import { AGENT_CONNECTION_HEADER } from '../../shared/protocol.ts'

function isAllowedConnectionUrl(rawUrl: string): boolean {
  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    return false
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false
  const host = parsed.hostname
    .toLowerCase()
    .replace(/^\[|\]$/g, '')
    .replace(/\.+$/, '')
  if (!host) return false
  // Block unspecified, link-local, and cloud metadata hosts while keeping localhost/127.0.0.1.
  if (
    host === '0.0.0.0' ||
    host === '::' ||
    host === '::ffff:0:0' ||
    host === '::ffff:0.0.0.0' ||
    host.startsWith('169.254.') ||
    host.startsWith('::ffff:169.254.') ||
    host.startsWith('::ffff:a9fe:') ||
    /^fe[89ab][0-9a-f]:/i.test(host) ||
    host === 'metadata.google.internal' ||
    host.endsWith('.metadata.google.internal') ||
    host === 'metadata.goog'
  ) {
    return false
  }
  return true
}

const connectionSchema = z.object({
  baseUrl: z
    .string()
    .trim()
    .max(500)
    .url()
    .refine(isAllowedConnectionUrl, 'unsupported or blocked host')
    .transform((url) => url.replace(/\/+$/, '')),
  apiKey: z.string().trim().max(1000).optional(),
})

/**
 * The person's own AI endpoint from the request header (base64url JSON), or undefined when they
 * use the server's. A malformed header is a 400, never a silent fallback to the server's key.
 */
export function readConnection(c: Context): AgentConnection | undefined {
  const raw = c.req.header(AGENT_CONNECTION_HEADER)
  if (!raw) return undefined
  const json: unknown = JSON.parse(Buffer.from(raw, 'base64url').toString())
  const { baseUrl, apiKey } = connectionSchema.parse(json)
  return { baseUrl, ...(apiKey ? { apiKey } : {}) }
}
