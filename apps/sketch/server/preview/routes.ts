// Route patterns use TanStack Router's syntax: `$id` is a path param.
const PARAM = /\$[A-Za-z0-9_]+/g

function patternRegExp(pattern: string): RegExp {
  const body = pattern
    .split('/')
    .map((part) =>
      part.startsWith('$')
        ? '[^/]+'
        : part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    )
    .join('/')
  return new RegExp(`^${body}/?$`)
}

export const hasParams = (pattern: string) => /\$[A-Za-z0-9_]/.test(pattern)

export const routeMatches = (pattern: string, path: string) =>
  patternRegExp(pattern).test(path.split(/[?#]/)[0]!)

// The panel route a concrete path belongs to; a static route beats a parameterised one.
export function routeKey(leaves: readonly string[], path: string): string {
  const clean = path.split(/[?#]/)[0]!.replace(/(.)\/$/, '$1')
  if (leaves.includes(clean)) return clean
  const params = (pattern: string) =>
    pattern.split('/').filter((part) => part.startsWith('$')).length
  return (
    leaves
      .filter((pattern) => routeMatches(pattern, clean))
      .sort((a, b) => params(a) - params(b))[0] ?? clean
  )
}

// A link the page already renders beats a guessed id; links to a sibling static route do not count.
export function resolveRoute(
  pattern: string,
  hrefs: readonly string[],
  leaves: readonly string[],
): string | null {
  if (!hasParams(pattern)) return pattern
  return (
    hrefs
      .map((href) => href.split(/[?#]/)[0]!)
      .find(
        (href) =>
          routeMatches(pattern, href) && routeKey(leaves, href) === pattern,
      ) ?? null
  )
}

export const guessRoute = (pattern: string) => pattern.replace(PARAM, '1')
