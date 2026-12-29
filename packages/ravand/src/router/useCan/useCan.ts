'use client'

import { useCallback } from 'react'

import { useRouter, useRouterState } from '@tanstack/react-router'

import { hasPermission } from '../hasPermission'
import type { Permission, RavandRouterContext } from '../types'

/**
 * The app's permission check (`auth.can` from router context), for buttons, columns and
 * sections. Given a list, the user needs all of them. Route access is enforced by `guard()`, not by this hook. Re-renders automatically
 * when `router.invalidate()` reloads matches (e.g. after a role or session change).
 *
 * @example
 * const can = useCan()
 * {can('orders.write') && <CreateOrderButton />}
 * {can(['orders.write', 'orders.refund']) && <RefundButton />}
 */
export function useCan(): (
  permission: Permission | readonly Permission[],
) => boolean {
  const router = useRouter()
  useRouterState({
    select: (state) => state.matches.map((match) => match.updatedAt).join(','),
  })
  const { can } = (router.options.context as RavandRouterContext).auth
  return useCallback((permission) => hasPermission(can, permission), [can])
}
