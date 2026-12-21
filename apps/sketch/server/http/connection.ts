import type { AgentConnection } from '../../shared/protocol.ts'
import type { Context } from 'hono'

import { z } from 'zod'

import { AGENT_CONNECTION_HEADER } from '../../shared/protocol.ts'

const connectionSchema = z.object({
  baseUrl: z
    .string()
    .trim()
    .max(500)
    .url()
    .refine((url) => /^https?:\/\//i.test(url), 'http(s) only')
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
