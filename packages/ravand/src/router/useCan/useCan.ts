import { useRouter } from '@tanstack/react-router'

import type { Permission, RavandRouterContext } from '../types'

/**
 * The app's permission check (`auth.can` from router context), for buttons, columns and
 * sections. Route access is enforced by `guard()`, not by this hook.
 *
 * @example
 * const can = useCan()
 * {can('orders.write') && <CreateOrderButton />}
 */
export function useCan(): (permission: Permission) => boolean {
  const router = useRouter()
  return (router.options.context as RavandRouterContext).auth.can
}
