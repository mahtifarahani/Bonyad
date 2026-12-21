import type { StaticDataRouteOption } from '@tanstack/react-router'

import { redirect } from '@tanstack/react-router'

import type { RavandRouterContext } from '../types'

/** Thrown by `guard()` when the user lacks a route's `staticData.permission`. */
export class AccessDeniedError extends Error {
  constructor() {
    super('دسترسی به این صفحه را ندارید.')
    this.name = 'AccessDeniedError'
  }
}

/** The part of TanStack's `beforeLoad` arguments `guard()` declares. */
export interface GuardArgs {
  context: RavandRouterContext
  location: { href: string }
}

/**
 * `matches` is read at runtime but deliberately left out of `GuardArgs`: TanStack types it from
 * the whole registered route tree, so declaring it — even as `unknown` — makes the guarded
 * route's type depend on itself (TS7022 in the app).
 */
type WithMatches = GuardArgs & {
  matches: ReadonlyArray<{ staticData?: StaticDataRouteOption }>
}

/**
 * `beforeLoad` for the protected layout. Put it once, on `routes/(app)/__layout.tsx`.
 * - Signed out → redirect to `auth.loginPath?redirect=<current url>`.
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
 */
export function guard() {
  return (args: GuardArgs) => {
    const { context, location, matches } = args as WithMatches
    const { auth } = context
    if (!auth.isAuthenticated()) {
      throw redirect({
        href: `${auth.loginPath}?redirect=${encodeURIComponent(location.href)}`,
      })
    }
    const denied = matches.some(
      ({ staticData }) =>
        staticData?.permission !== undefined &&
        !auth.can(staticData.permission),
    )
    if (denied) throw new AccessDeniedError()
  }
}
