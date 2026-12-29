import type { StaticDataRouteOption } from '@tanstack/react-router'

import { redirect } from '@tanstack/react-router'

import { hasPermission } from '../hasPermission'
import type { RavandRouterContext } from '../types'

/**
 * Thrown by `guard()` when the user lacks a route's `staticData.permission`. Its message is for
 * logs; `ErrorPage` shows the user the text from `RavandProvider`'s strings.
 */
export class AccessDeniedError extends Error {
  constructor() {
    super('Access denied: missing permission for this route')
    this.name = 'AccessDeniedError'
  }
}

/**
 * The part of TanStack Router's `beforeLoad` arguments `guard()` reads: the router context, the
 * current location and the matched routes (outermost first). TanStack passes more; `guard()`
 * reads only these.
 *
 * @example
 * // What TanStack passes to beforeLoad fits GuardArgs:
 * const args: GuardArgs = {
 *   context: router.options.context,
 *   location: router.state.location,
 *   matches: router.state.matches,
 * }
 */
export interface GuardArgs {
  context: RavandRouterContext
  /** TanStack's `ParsedLocation` (already without the router's `basepath`). */
  location: {
    /** Path, search and hash, e.g. `/orders?page=2#top`. */
    href: string
    /** e.g. `/orders`. */
    pathname: string
    /** e.g. `?page=2` (`''` when empty). */
    searchStr: string
    /** Without the leading `#` (`''` when empty). */
    hash: string
  }
  /** Every matched route, outermost first; `guard()` reads their `staticData.permission`. */
  matches: ReadonlyArray<GuardMatch>
}

/**
 * The parameter type of the function `guard()` returns: `GuardArgs` without `matches`. TanStack
 * types `matches` from the whole registered route tree, so declaring it on a `beforeLoad`
 * parameter (even as `unknown`) makes the guarded route's type depend on itself (TS7022 in the
 * app). TanStack always passes `matches`; `guard()` reads it at runtime.
 */
export type GuardBeforeLoadArgs = Omit<GuardArgs, 'matches'>

/**
 * One matched route as `guard()` sees it (TanStack's `RouteMatch` has more).
 *
 * @example
 * const match: GuardMatch = { staticData: { permission: 'orders.read' } }
 */
export interface GuardMatch {
  staticData?: StaticDataRouteOption
}

/**
 * Options of `guard()`.
 *
 * @example
 * guard({ basepath: '/admin' })
 */
export interface GuardOptions {
  /**
   * The router's `basepath` (e.g. `'/admin'`). TanStack Router already strips it from
   * `location`; pass it only when your setup leaves it in, and `guard()` strips it from the
   * `?redirect=` path too.
   */
  basepath?: string
  /**
   * Waited for before `auth.isAuthenticated()` is asked, for a session that comes back after a
   * request: a token kept in memory, a refresh cookie. Without it a signed-in user who reloads the
   * page counts as signed out. Return the same promise every time, because `guard()` calls it before
   * each navigation. When it rejects, the route shows its error component.
   */
  ready?: () => Promise<unknown>
}

const ABSOLUTE_URL = /^[a-z][a-z\d+.-]*:/i

/** `/admin/orders` → `/orders` for basepath `/admin` (only on a segment boundary). */
function stripBasepath(pathname: string, basepath: string | undefined) {
  const base = basepath?.replace(/\/+$/, '')
  if (!base) return pathname
  if (pathname === base) return '/'
  return pathname.startsWith(`${base}/`)
    ? pathname.slice(base.length)
    : pathname
}

/** The app-relative URL to come back to after signing in, e.g. `/orders?page=2#top`. */
function returnPath(location: GuardArgs['location'], basepath?: string) {
  const hash = location.hash ? `#${location.hash}` : ''
  return `${stripBasepath(location.pathname, basepath)}${location.searchStr}${hash}`
}

/**
 * `beforeLoad` for the protected layout. Put it once, on `routes/(app)/__layout.tsx`.
 * - Signed out → redirect to `auth.loginPath?redirect=<current path>`. The path is relative to
 *   the app (no router `basepath`: `/orders?page=2`, never `/admin/orders?page=2`), so the login
 *   page can `navigate({ to: search.redirect })` as is; the router adds the basepath to the login
 *   URL itself.
 * - Any matched route whose `staticData.permission` fails `auth.can` → `AccessDeniedError`, which
 *   the router's error component shows as "access denied".
 *
 * Pages never repeat their permission: it lives only in `staticData`.
 *
 * @example
 * export const Route = createFileRoute('/(app)')({
 *   beforeLoad: guard(),
 *   component: MainLayout,
 * })
 *
 * @example
 * // A router mounted under a basepath that your setup leaves in `location`
 * createRouter({ routeTree, basepath: '/admin', context })
 * export const Route = createFileRoute('/(app)')({ beforeLoad: guard({ basepath: '/admin' }) })
 *
 * @example
 * // A session that is restored by a request after the page loads
 * // modules/Panel/auth.ts
 * let restored: Promise<void> | undefined
 * export const sessionRestored = () => (restored ??= refreshSession())
 * // routes/(app)/__layout.tsx
 * export const Route = createFileRoute('/(app)')({ beforeLoad: guard({ ready: sessionRestored }) })
 */
export function guard(
  options: GuardOptions & { ready: () => Promise<unknown> },
): (args: GuardBeforeLoadArgs) => Promise<void>
export function guard(
  options?: GuardOptions,
): (args: GuardBeforeLoadArgs) => void
export function guard({ basepath, ready }: GuardOptions = {}) {
  const check = (args: GuardBeforeLoadArgs): void => {
    const { context, location, matches } = args as GuardArgs
    const { auth } = context
    if (!auth.isAuthenticated()) {
      const back = returnPath(location, basepath)
      const { loginPath } = auth
      // An external login page or one with its own query: write the URL by hand.
      if (ABSOLUTE_URL.test(loginPath) || loginPath.includes('?')) {
        const separator = loginPath.includes('?') ? '&' : '?'
        throw redirect({
          href: `${loginPath}${separator}redirect=${encodeURIComponent(back)}`,
        })
      }
      // `to` is an in-app path: the router adds its basepath to the login URL.
      // (`as never`: an app's registered routes type `to`; loginPath is a plain string.)
      throw redirect({ to: loginPath, search: { redirect: back } } as never)
    }
    const denied = matches.some(
      ({ staticData }) => !hasPermission(auth.can, staticData?.permission),
    )
    if (denied) throw new AccessDeniedError()
  }
  if (!ready) return check
  return async (args: GuardBeforeLoadArgs) => {
    await ready()
    check(args)
  }
}
