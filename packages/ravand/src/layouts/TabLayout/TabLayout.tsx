import type { ReactNode } from 'react'

import { Tabs, TabsList, TabsTrigger } from '@bonyad/ui/tabs'
import {
  Link,
  Outlet,
  useMatch,
  useMatches,
  useParams,
  useRouter,
} from '@tanstack/react-router'

import { useRavandStrings } from '../../app'
import { useCan } from '../../router'
import { PageLayout, type PageLayoutProps } from '../PageLayout/PageLayout'

export interface TabLayoutProps {
  /** Defaults to this route's `staticData.title`. Pass it for entity names. */
  title?: ReactNode
  /** Text under the title. Defaults to this route's `staticData.description`. */
  description?: ReactNode
  actions?: ReactNode
  /** Previous / next record navigation (`RecordPager`), shown in the header beside breadcrumbs. */
  pager?: ReactNode
  /**
   * The page's width, as in `PageLayout`: `narrow` for settings tabs, `full` for a record. One width
   * for every tab, picked for the widest one: a width that depends on the tab makes the page jump.
   */
  width?: PageLayoutProps['width']
  /**
   * Shown between the page header and the tabs, e.g. the steps of an import or a summary strip. Only
   * for what every tab shows; a notice of some tabs goes below the tabs, so they don't move.
   */
  beforeTabs?: ReactNode
  /** Replaces the default `<Outlet />`. */
  children?: ReactNode
}

/**
 * A page with tabs, one per child route with `staticData.tab` (ordered by `tab.order`, hidden
 * without its `permission`). Each tab is a link to its route (shadcn `Tabs` rendering
 * `Link`s), so tabs have URLs, the back button works, and the child route renders below.
 * Child routes render content only.
 *
 * Choose between two patterns for the parent route:
 * - **Static title/description** (from `staticData`, no actions): pass `component: TabLayout`
 *   directly on the route.
 * - **Dynamic title, description, or actions** (from loaded data): render `<TabLayout>` inside
 *   a `DetailPage` wrapper component (see the `tabs` recipe). Return
 *   `head: ({ loaderData }) => ({ meta: loaderData ? [{ title: loaderData.name }] : undefined })`
 *   on the detail route so the breadcrumb also shows the loaded record name instead of `staticData.title`.
 *
 * @example
 * // Static title from staticData — use TabLayout directly on the route:
 * // routes/(app)/settings/__layout.tsx
 * export const Route = createFileRoute('/(app)/settings')({
 *   staticData: { title: 'تنظیمات', description: 'پیکربندی پنل' },
 *   component: TabLayout,
 * })
 * // routes/(app)/settings/security.tsx
 * export const Route = createFileRoute('/(app)/settings/security')({
 *   staticData: { title: 'امنیت', tab: { order: 2 } },
 *   component: SettingsSecurityPage,
 * })
 *
 * @example
 * // Dynamic title and actions from loaded data — wrap TabLayout in a DetailPage:
 * // modules/Orders/modules/Detail/Page.tsx
 * export function OrderDetailPage() {
 *   const { id } = route.useParams()
 *   const { data: order } = useSuspenseQuery(orderQuery(id))
 *   return (
 *     <TabLayout
 *       title={order.code}
 *       description={order.customer}
 *       actions={<OrderStatusAction order={order} />}
 *     />
 *   )
 * }
 */
export function TabLayout({
  title,
  description,
  actions,
  pager,
  width,
  beforeTabs,
  children,
}: TabLayoutProps) {
  const router = useRouter()
  const can = useCan()
  const t = useRavandStrings()
  const self = useMatch({ strict: false })
  const params = useParams({ strict: false })
  const matched = useMatches({
    select: (matches) => matches.map((match) => match.routeId),
  })

  const tabs = Object.values(router.routesById)
    .filter((route) => {
      const data = route.options.staticData
      return (
        route.parentRoute?.id === self.routeId &&
        data?.tab &&
        (data.permission === undefined || can(data.permission))
      )
    })
    .sort(
      (a, b) =>
        (a.options.staticData?.tab?.order ?? 0) -
        (b.options.staticData?.tab?.order ?? 0),
    )
  const active = tabs.find((route) => matched.includes(route.id))?.id ?? null

  return (
    <PageLayout
      title={title ?? self.staticData?.title}
      description={description ?? self.staticData?.description}
      actions={actions}
      pager={pager}
      width={width}
    >
      {beforeTabs}
      {tabs.length > 0 && (
        <Tabs
          value={active}
          // The arrow keys only move focus: opening each tab on the way would load its page.
          activation="manual"
          onValueChange={(id, { event }) => {
            // A click or Enter follows the tab's own link. This is for a change without one, like
            // UI SDK's agent bridge.
            const route = tabs.find((tab) => tab.id === id)
            if (route && event?.type !== 'click')
              void router.navigate({
                to: route.fullPath,
                params: params as never,
              })
          }}
        >
          <TabsList variant="line" aria-label={t.pageSections}>
            {tabs.map((route) => {
              const Badge = route.options.staticData?.tab?.badge
              return (
                <TabsTrigger
                  key={route.id}
                  value={route.id}
                  // Child routes are only known at runtime: untyped `to` / `params`.
                  render={<Link to={route.fullPath} params={params as never} />}
                >
                  {route.options.staticData?.title}
                  {Badge && <Badge />}
                </TabsTrigger>
              )
            })}
          </TabsList>
        </Tabs>
      )}
      {children ?? <Outlet />}
    </PageLayout>
  )
}
