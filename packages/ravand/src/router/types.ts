import type { Hotkey } from '@tanstack/react-hotkeys'
import type { QueryClient } from '@tanstack/react-query'
import type { ComponentType } from 'react'

/**
 * Register the app's permission names so every `permission` is checked by the compiler.
 *
 * @example
 * declare module '@bonyad/ravand/router' {
 *   interface Register {
 *     permission: 'orders.read' | 'orders.write'
 *   }
 * }
 */
// oxlint-disable-next-line typescript/no-empty-object-type -- filled by module augmentation
export interface Register {}

/** The app's permission union (from `Register`), or `string` when none is registered. */
export type Permission = Register extends { permission: infer P extends string }
  ? P
  : string

/**
 * App-owned auth state. Ravand stores no tokens: `guard()`, `useCan()` and `useMenu()` only call
 * these functions.
 */
export interface RavandAuth {
  /**
   * Called before every navigation inside the guarded layout. It answers at once, so a session that
   * comes back after a request (a token kept in memory, a refresh cookie) goes in `guard({ ready })`.
   */
  isAuthenticated: () => boolean
  /** Permission check used by `guard()`, `useCan()`, the menu and tabs. */
  can: (permission: Permission) => boolean
  /** Where `guard()` sends signed-out users (with `?redirect=`). */
  loginPath: string
}

/**
 * The router context Ravand expects:
 * `createRouter({ routeTree, context: { queryClient, auth } })` and
 * `createRootRouteWithContext<RavandRouterContext>()`.
 */
export interface RavandRouterContext {
  queryClient: QueryClient
  auth: RavandAuth
}

/** A menu/tab icon: a Tabler icon component (`IconPackage`) or anything with the same props. */
export type RouteIcon = ComponentType<{
  className?: string
  size?: number | string
  stroke?: number | string
}>

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    /**
     * The page title: menu label, breadcrumb, tab label and document title. For a record detail
     * route, return `head: ({ loaderData }) => ({ meta: [{ title: loaderData.name }] })` on the
     * route so `useBreadcrumbs()` shows the loaded name and falls back to `staticData.title`.
     */
    title?: string
    /**
     * Text under the page title. `PageLayout` and `TabLayout` show it when they get no
     * `description` prop, so a route can use `component: TabLayout` directly.
     */
    description?: string
    /** Menu icon. */
    icon?: RouteIcon
    /**
     * Permission needed to open this route (and every route below it). `guard()` enforces it;
     * menus and tabs hide routes the user cannot open. A list needs all of them:
     * `['shipments.update', 'shipments.register']`.
     */
    permission?: Permission | readonly Permission[]
    /**
     * Show this route in the sidebar (and optionally pin or exclude it in `MainLayout`'s mobile
     * `bottomNavigation` with `bottom: true | false`). Nesting follows the route tree.
     * `group` puts routes under a shared section heading in the sidebar, the mobile "More" drawer
     * and `CommandPalette` (ordered by each group's first item; ungrouped items stay without a
     * heading). `shortTitle` replaces a long `title` in the mobile bar, where there is room for
     * about ten letters. `badge` is a component beside the title, such as a count of open items:
     * it reads its own number (`useQuery`) and returns `<Badge shape="count" variant="secondary">`,
     * or `null` when there is nothing to show.
     *
     * @example
     * function PendingCount() {
     *   const { data } = useQuery(pendingCountQuery())
     *   const { formatNumber } = useLocale()
     *   if (!data) return null
     *   return <Badge shape="count" variant="secondary">{formatNumber(data)}</Badge>
     * }
     * // staticData: { title: 'سفارش‌ها', icon: IconPackage, menu: { order: 2, badge: PendingCount } }
     */
    menu?: {
      order?: number
      group?: string
      bottom?: boolean
      shortTitle?: string
      badge?: ComponentType
    }
    /**
     * Show this route as a tab of its parent's `TabLayout`.
     * `group` puts the route under a shared heading in `<TabLayout orientation="vertical">` (and
     * its phone `Select` drawer). `badge` renders beside the tab label — for counts use
     * `<Badge shape="count" variant="secondary">`.
     *
     * @example
     * // staticData: { title: 'اقلام', tab: { order: 2, badge: ItemsCountBadge } }
     * // staticData: { title: 'امنیت', tab: { order: 3, group: 'دسترسی و امنیت' } }
     */
    tab?: { order?: number; group?: string; badge?: ComponentType }
    /**
     * A keyboard shortcut that opens this route, such as the sequence `['G', 'O']` (press G, then
     * O). `MainLayout` registers it (`useRouteHotkeys`) for every route the user may open whose
     * path params the current page has, so a tab's shortcut works on its siblings. It shows in
     * the shortcuts dialog (`?`) and in `CommandPalette`.
     */
    hotkey?: Hotkey
  }
}
