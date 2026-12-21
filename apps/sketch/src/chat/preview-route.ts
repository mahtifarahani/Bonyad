// The in-iframe route report can echo `version` back while viewing; never carry it to live.
export function versionRoute(route: string, turn?: number): string {
  const u = new URL(route, 'http://preview.invalid')
  u.searchParams.delete('version')
  if (turn !== undefined) u.searchParams.set('version', String(turn))
  return u.pathname + u.search + u.hash
}

// Tables keep their whole state as JSON in `state`, and `version` only busts the cache; the address bar shows the readable part.
export function displayRoute(route: string): string {
  const u = new URL(route, 'http://preview.invalid')
  u.searchParams.delete('state')
  u.searchParams.delete('version')
  try {
    return decodeURIComponent(u.pathname + u.search)
  } catch {
    return u.pathname + u.search
  }
}
