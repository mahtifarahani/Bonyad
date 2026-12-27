import type { Hotkey } from '@tanstack/react-hotkeys'
import {
  type AnyRoute,
  type AnyRouter,
  useRouter,
  useRouterState,
} from '@tanstack/react-router'

import { hasPermission } from '../hasPermission'
import type { RavandRouterContext, RouteIcon } from '../types'

export interface MenuItem {
  to: string
  title: string
  /** From `staticData.menu.shortTitle`: the label in `MainLayout`'s mobile bottom navigation. */
  shortTitle?: string
  icon?: RouteIcon
  /** The route's `staticData.hotkey`. */
  hotkey?: Hotkey
  /** From `staticData.menu.bottom`: include or exclude in `MainLayout`'s mobile bottom navigation. */
  bottom?: boolean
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

/** The menu's items for the signed-in user, outside React. */
export function menuItems(router: AnyRouter): MenuItem[] {
  const { auth } = router.options.context as RavandRouterContext
  return (Object.values(router.routesById) as AnyRoute[])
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
      shortTitle: route.options.staticData?.menu?.shortTitle,
      icon: route.options.staticData?.icon,
      hotkey: route.options.staticData?.hotkey,
      bottom: route.options.staticData?.menu?.bottom,
    }))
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
  return menuItems(router)
}
