import { useRouter, useRouterState } from '@tanstack/react-router'

import type { Permission, RavandRouterContext } from '../types'

/**
 * The app's permission check (`auth.can` from router context), for buttons, columns and
 * sections. Route access is enforced by `guard()`, not by this hook. Re-renders automatically
 * when `router.invalidate()` reloads matches (e.g. after a role or session change).
 *
 * @example
 * const can = useCan()
 * {can('orders.write') && <CreateOrderButton />}
 */
export function useCan(): (permission: Permission) => boolean {
  const router = useRouter()
  useRouterState({
    select: (state) => state.matches.map((match) => match.updatedAt).join(','),
  })
  return (router.options.context as RavandRouterContext).auth.can
}
