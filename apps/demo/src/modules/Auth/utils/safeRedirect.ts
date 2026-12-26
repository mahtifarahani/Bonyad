/**
 * Accept only relative in-app paths starting with a single `/` (never `//evil.com`, `/\evil.com`,
 * or another `/login` loop).
 */
export function resolveSafeRedirect(raw: string | undefined): string {
  if (!raw) return '/dashboard'
  const trimmed = raw.trim()
  if (!/^\/(?!\/|\\)/.test(trimmed)) return '/dashboard'
  if (trimmed === '/login' || trimmed.startsWith('/login?')) return '/dashboard'
  return trimmed
}
