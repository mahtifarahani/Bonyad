'use client'

import type { ComponentType } from 'react'

import type { Hotkey } from '@tanstack/react-hotkeys'
import {
  type AnyRoute,
  useRouter,
  useRouterState,
} from '@tanstack/react-router'

import { hasPermission } from '../hasPermission'
import type { RavandRouterContext, RouteIcon } from '../types'

export interface MenuItem {
  to: string
  title: string
  /** From `staticData.menu.group`: optional section heading in the sidebar, mobile drawer and `CommandPalette`. */
  group?: string
  /** From `staticData.menu.shortTitle`: the label in `MainLayout`'s mobile bottom navigation. */
  shortTitle?: string
  icon?: RouteIcon
  /** The route's `staticData.hotkey`. */
  hotkey?: Hotkey
  /** From `staticData.menu.bottom`: include or exclude in `MainLayout`'s mobile bottom navigation. */
  bottom?: boolean
  /** From `staticData.menu.badge`: a component shown beside the title, such as a count. */
  badge?: ComponentType
}

function isBranchPermitted(
  can: RavandRouterContext['auth']['can'],
  route: AnyRoute,
): boolean {
  for (
    let current: AnyRoute | undefined = route;
    current;
    current = current.parentRoute
  ) {
    if (!hasPermission(can, current.options.staticData?.permission)) {
      return false
    }
  }
  return true
}

/**
 * Sidebar items: routes with `staticData.menu`, filtered by `auth.can` across the whole route
 * branch (matching `guard()`), sorted by `menu.order`. Routes with path params never appear.
 *
 * @example
 * const items = useMenu()
 */
export function useMenu(): MenuItem[] {
  const router = useRouter()
  useRouterState({
    select: (state) => state.matches.map((match) => match.updatedAt).join(','),
  })
  const { auth } = router.options.context as RavandRouterContext
  return Object.values(router.routesById)
    .filter((route) => {
      const data = route.options.staticData
      return (
        data?.menu &&
        !route.fullPath.includes('$') &&
        isBranchPermitted(auth.can, route)
      )
    })
    .sort(
      (a, b) =>
        (a.options.staticData?.menu?.order ?? 0) -
        (b.options.staticData?.menu?.order ?? 0),
    )
    .map((route) => ({
      to: route.fullPath,
      title: route.options.staticData?.title ?? route.fullPath,
      group: route.options.staticData?.menu?.group?.trim() || undefined,
      shortTitle: route.options.staticData?.menu?.shortTitle,
      icon: route.options.staticData?.icon,
      hotkey: route.options.staticData?.hotkey,
      bottom: route.options.staticData?.menu?.bottom,
      badge: route.options.staticData?.menu?.badge,
    }))
}
