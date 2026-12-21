import type { AgentConnection } from '../../shared/protocol'

import { useSyncExternalStore } from 'react'

import { AGENT_CONNECTION_HEADER } from '../../shared/protocol'
import { readPref, writePref } from './prefs'

// The person's own AI endpoint, kept in this browser only. Every API request carries it; the
// server holds it in memory for their chats and never saves it.
const KEY = 'sketch.agentConnection'
const listeners = new Set<() => void>()

function parse(raw: string | null): AgentConnection | null {
  try {
    const value: unknown = JSON.parse(raw ?? 'null')
    if (!value || typeof value !== 'object') return null
    const { baseUrl, apiKey } = value as Record<string, unknown>
    if (typeof baseUrl !== 'string' || !baseUrl) return null
    return {
      baseUrl,
      ...(typeof apiKey === 'string' && apiKey ? { apiKey } : {}),
    }
  } catch {
    return null
  }
}

let cached: { raw: string | null; value: AgentConnection | null } | undefined
export function readConnection(): AgentConnection | null {
  const raw = readPref(KEY)
  if (cached?.raw !== raw) cached = { raw, value: parse(raw) }
  return cached.value
}

export function saveConnection(next: AgentConnection | null): void {
  if (next) writePref(KEY, JSON.stringify(next))
  else
    try {
      localStorage.removeItem(KEY)
    } catch {
      /* Storage may be disabled. */
    }
  for (const fn of listeners) fn()
}

export function useConnection(): AgentConnection | null {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    readConnection,
    () => null,
  )
}

/** The request header for a connection (base64url JSON, as server/http/connection.ts reads it). */
export function connectionHeader(
  connection: AgentConnection | null = readConnection(),
): Record<string, string> {
  if (!connection) return {}
  const bytes = new TextEncoder().encode(JSON.stringify(connection))
  const base64 = btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
  return { [AGENT_CONNECTION_HEADER]: base64 }
}
