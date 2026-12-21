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
import { PageLayout } from '../PageLayout/PageLayout'

export interface TabLayoutProps {
  /** Defaults to this route's `staticData.title`. Pass it for entity names. */
  title?: ReactNode
  /** Text under the title. Defaults to this route's `staticData.description`. */
  description?: ReactNode
  actions?: ReactNode
  /** Replaces the default `<Outlet />`. */
  children?: ReactNode
}

/**
 * A page with tabs, one per child route with `staticData.tab` (ordered by `tab.order`, hidden
 * without its `permission`). Each tab is a link to its route (shadcn `Tabs` rendering
 * `Link`s), so tabs have URLs, the back button works, and the child route renders below. Use it
 * as the component of the parent route (`component: TabLayout`: the title and description come
 * from its `staticData`); the child routes render content only.
 *
 * @example
 * // routes/(app)/orders/$id/__layout.tsx
 * export const Route = createFileRoute('/(app)/orders/$id')({
 *   staticData: { title: 'سفارش', description: 'جزئیات و اقلام سفارش' },
 *   component: TabLayout,
 * })
 * // routes/(app)/orders/$id/items.tsx
 * export const Route = createFileRoute('/(app)/orders/$id/items')({
 *   staticData: { title: 'اقلام', tab: { order: 2 } },
 *   component: OrderItemsTab,
 * })
 */
export function TabLayout({
  title,
  description,
  actions,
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
    >
      <Tabs value={active}>
        <TabsList variant="line" aria-label={t.pageSections}>
          {tabs.map((route) => {
            const Badge = route.options.staticData?.tab?.badge
            return (
              <TabsTrigger
                key={route.id}
                value={route.id}
                nativeButton={false}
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
      {children ?? <Outlet />}
    </PageLayout>
  )
}
