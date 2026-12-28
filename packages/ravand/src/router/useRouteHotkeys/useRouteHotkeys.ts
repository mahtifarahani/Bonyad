'use client'

import { useHotkeys, type UseHotkeyDefinition } from '@tanstack/react-hotkeys'
import {
  useMatches,
  useNavigate,
  useParams,
  useRouter,
} from '@tanstack/react-router'

import { outsideOverlay, useRavandStrings } from '../../app'
import { hasPermission } from '../hasPermission'
import type { RavandRouterContext } from '../types'

/**
 * Registers each route's `staticData.hotkey`: pressing it opens that route. Only routes the user
 * may open (`auth.can`); a tab, or a route with path params, only while its parent is open, with
 * the current params: `/orders/$id/items` works on `/orders/7` (a sibling tab), not on `/orders` or
 * `/customers/7`, so tabs of different pages can share keys. Off while focus is in a dialog or a
 * menu. `MainLayout` calls
 * it; call it yourself in a panel without `MainLayout`.
 *
 * @example
 * // routes/(app)/orders/__layout.tsx
 * export const Route = createFileRoute('/(app)/orders')({
 *   staticData: { title: 'سفارش‌ها', menu: { order: 1 }, hotkey: ['G', 'O'] },
 * })
 * // a custom shell:
 * function Shell() {
 *   useRouteHotkeys()
 *   return <Outlet />
 * }
 */
export function useRouteHotkeys(): void {
  const router = useRouter()
  const navigate = useNavigate()
  const t = useRavandStrings()
  const params = useParams({ strict: false }) as Record<string, unknown>
  const open = useMatches({
    select: (matches) => matches.map((m) => m.routeId),
  })
  const { auth } = router.options.context as RavandRouterContext

  const definitions = Object.values(router.routesById).flatMap(
    (route): UseHotkeyDefinition[] => {
      const data = route.options.staticData
      if (!data?.hotkey) return []
      if (!hasPermission(auth.can, data.permission)) return []
      const parent = route.parentRoute?.id
      const onlyBesideParent = data.tab || route.fullPath.includes('$')
      if (onlyBesideParent && !(parent && open.includes(parent))) return []
      const title = data.title ?? route.fullPath
      return [
        {
          hotkey: data.hotkey,
          callback: () =>
            // Routes are only known at runtime: untyped `to` / `params`.
            void navigate({ to: route.fullPath, params: params as never }),
          options: {
            meta: { name: t.goTo(title), group: t.shortcutsNavigation },
          },
        },
      ]
    },
  )
  useHotkeys(definitions, { enabled: outsideOverlay })
}
