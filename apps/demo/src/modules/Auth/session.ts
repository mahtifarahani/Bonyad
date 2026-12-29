import { clearRememberedLists } from '@bonyad/ravand/layouts'
import type { Permission, RavandAuth } from '@bonyad/ravand/router'

import {
  request,
  setAccessTokenProvider,
  setSessionRefresher,
} from '@/modules/API/client'

export interface SessionUser {
  id: string
  name: string
  email: string
  permissions: readonly Permission[]
}

export interface SessionPayload {
  accessToken: string
  user: SessionUser
}

// Kept only in memory (never localStorage): a page reload restores it via the HttpOnly refresh cookie.
let accessToken: string | null = null
let currentUser: SessionUser | null = null
let granted = new Set<Permission>()
let restored: Promise<boolean> | null = null

function applySession(payload: SessionPayload | null) {
  if (!payload) {
    accessToken = null
    currentUser = null
    granted = new Set()
    return
  }
  accessToken = payload.accessToken
  currentUser = payload.user
  granted = new Set(payload.user.permissions)
}

export function getAccessToken(): string | null {
  return accessToken
}

export function getSessionUser(): SessionUser | null {
  return currentUser
}

/** Exchanges the HttpOnly refresh cookie for a fresh access token in memory. */
export async function refreshAccessToken(baseUrl = ''): Promise<boolean> {
  try {
    const payload = await request<SessionPayload>(
      `${baseUrl}/api/auth/refresh`,
      { method: 'POST', credentials: 'include', _retried: true },
    )
    applySession(payload)
    return true
  } catch {
    applySession(null)
    return false
  }
}

/**
 * Pass to `guard({ ready: restoreSession })` on `routes/(app)/__layout.tsx`.
 * Caches one promise across navigations so reload waits once for the refresh cookie before
 * deciding whether to render the panel or redirect to `/login?redirect=...`.
 */
export function restoreSession(baseUrl = ''): Promise<boolean> {
  restored ??= refreshAccessToken(baseUrl)
  return restored
}

/** Call from the real backend's login form before following a validated redirect. */
export async function loginWithPassword(
  credentials: { email: string; password: string },
  baseUrl = '',
): Promise<SessionUser> {
  const payload = await request<SessionPayload>(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    credentials: 'include',
    json: credentials,
    _retried: true,
  })
  applySession(payload)
  restored = Promise.resolve(true)
  return payload.user
}

/** Clears the in-memory session and server refresh cookie, then resets remembered list filters. */
export async function logoutSession(baseUrl = ''): Promise<void> {
  try {
    await request<void>(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      credentials: 'include',
      _retried: true,
    })
  } finally {
    applySession(null)
    restored = null
    clearRememberedLists()
  }
}

/** Call once at app startup (`main.tsx`) to wire the Bearer header and single-flight 401 refresh. */
export function wireSession(baseUrl = '') {
  setAccessTokenProvider(getAccessToken, baseUrl)
  setSessionRefresher(() => refreshAccessToken(baseUrl))
}

/** Reset in-memory state (for tests). */
export function resetSession() {
  applySession(null)
  restored = null
  setAccessTokenProvider(null)
  setSessionRefresher(null)
}

/**
 * Pass into `createRouter({ context: { queryClient, auth: sessionAuth } })` and pair with
 * `beforeLoad: guard({ ready: restoreSession })` on `routes/(app)/__layout.tsx`.
 */
export const sessionAuth: RavandAuth = {
  isAuthenticated: () => accessToken !== null,
  can: (permission) => granted.has(permission),
  loginPath: '/login',
}
