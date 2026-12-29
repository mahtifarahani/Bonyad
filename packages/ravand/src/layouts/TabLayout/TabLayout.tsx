'use client'

import type { ReactNode } from 'react'

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@bonyad/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@bonyad/ui/tabs'
import {
  Link,
  Outlet,
  useMatch,
  useMatches,
  useNavigate,
  useParams,
  useRouter,
} from '@tanstack/react-router'
import { cn } from 'tailwind-variants'

import { useRavandStrings } from '../../app'
import { useCan } from '../../router'
import { groupByLabel } from '../MainLayout/groupMenu'
import { PageLayout, type PageLayoutProps } from '../PageLayout/PageLayout'

export interface TabLayoutItem {
  /** Full path of the child tab route (e.g. `'/settings/team'`). */
  to: string
  /** Title from `staticData.title` (falls back to `to`). */
  title: string
  /** Optional group heading from `staticData.tab.group`. */
  group?: string
}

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
  /**
   * `'horizontal'` (default): a top tab bar for up to about five child routes.
   * `'vertical'`: a grouped second menu at the inline start on desktop (`>= md`) and a full-width
   * `Select` drawer on phones (`< md`), suited to settings and multi-section pages.
   */
  orientation?: 'horizontal' | 'vertical'
  /**
   * Optional runtime filter to hide child tabs in addition to `staticData.permission` (for example,
   * feature flags or tenant capabilities loaded from an API). Filtering only changes navigation.
   * Use a route guard when a hidden section should also deny direct access.
   */
  filterTabs?: (tab: TabLayoutItem) => boolean
  /** Replaces the default `<Outlet />`. */
  children?: ReactNode
}

/**
 * A page with child sections, one per child route with `staticData.tab` (ordered by `tab.order`,
 * hidden without its `permission` or when `filterTabs` returns `false`). Each section is a link to
 * its route, so tabs have URLs, the back button works, and the child route renders inside the
 * layout. Child routes render content only.
 *
 * Choose between two orientations:
 * - **`orientation="horizontal"`** (default): horizontal shadcn `Tabs` (`TabsList variant="line"`),
 *   for record detail pages and sections with fewer than five tabs.
 * - **`orientation="vertical"`**: a start-aligned second menu on desktop (supporting optional
 *   `staticData.tab.group` headings and `staticData.icon`) that collapses into a bottom-drawer
 *   `Select` on phones. Use for settings pages or sections with five or more sub-pages (see the
 *   `settings-with-menu` recipe).
 *
 * Choose between two parent route patterns:
 * - **Static title/description** (from `staticData`, no actions): pass `component: TabLayout`
 *   directly on the route.
 * - **Dynamic title, description, or actions** (from loaded data): render `<TabLayout>` inside
 *   a wrapper component (see the `tabs` recipe). Return
 *   `head: ({ loaderData }) => ({ meta: loaderData ? [{ title: loaderData.name }] : undefined })`
 *   on the detail route so the breadcrumb also shows the loaded record name instead of `staticData.title`.
 *
 * @example
 * // Static title from staticData — use TabLayout directly on the route:
 * // routes/(app)/settings/__layout.tsx
 * export const Route = createFileRoute('/(app)/settings')({
 *   staticData: { title: 'تنظیمات', description: 'پیکربندی پنل' },
 *   component: () => <TabLayout orientation="vertical" width="wide" />,
 * })
 * // routes/(app)/settings/security.tsx
 * export const Route = createFileRoute('/(app)/settings/security')({
 *   staticData: {
 *     title: 'امنیت',
 *     tab: {
 *       order: 2,
 *       group: 'دسترسی و امنیت',
 *       // For a numeric tab count, use `<Badge shape="count" variant="secondary">`.
 *       badge: () => <Badge shape="count" variant="secondary">۳</Badge>,
 *     },
 *   },
 *   component: SettingsSecurityPage,
 * })
 *
 * @example
 * // Dynamic title, actions, or runtime capability filtering:
 * // modules/Orders/modules/Detail/Page.tsx
 * export function OrderDetailPage() {
 *   const { id } = route.useParams()
 *   const { data: order } = useSuspenseQuery(orderQuery(id))
 *   return (
 *     <TabLayout
 *       title={order.code}
 *       description={order.customer}
 *       actions={<OrderStatusAction order={order} />}
 *       filterTabs={(tab) => tab.to !== '/system/crm' || crmEnabled}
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
  orientation = 'horizontal',
  filterTabs,
  children,
}: TabLayoutProps) {
  const router = useRouter()
  const navigate = useNavigate()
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
      if (
        route.parentRoute?.id !== self.routeId ||
        !data?.tab ||
        (data.permission !== undefined && !can(data.permission))
      ) {
        return false
      }
      if (!filterTabs) return true
      return filterTabs({
        to: route.fullPath,
        title: data.title ?? route.fullPath,
        group: data.tab.group?.trim() || undefined,
      })
    })
    .sort(
      (a, b) =>
        (a.options.staticData?.tab?.order ?? 0) -
        (b.options.staticData?.tab?.order ?? 0),
    )
  const active = tabs.find((route) => matched.includes(route.id))?.id ?? null
  const content = children ?? <Outlet />

  if (orientation === 'vertical') {
    const groups = groupByLabel(
      tabs,
      (route) => route.options.staticData?.tab?.group,
    )
    return (
      <PageLayout
        title={title ?? self.staticData?.title}
        description={description ?? self.staticData?.description}
        actions={actions}
        pager={pager}
        width={width}
      >
        {beforeTabs}
        {tabs.length > 0 ? (
          <div className="flex min-w-0 flex-col gap-4 md:grid md:grid-cols-[13.5rem_minmax(0,1fr)] md:items-start md:gap-6">
            <div className="md:hidden">
              <Select
                value={active}
                items={tabs.map((route) => ({
                  value: route.id,
                  label: route.options.staticData?.title ?? route.fullPath,
                }))}
                onValueChange={(next) => {
                  const target = tabs.find((route) => route.id === next)
                  if (target) {
                    void navigate({
                      to: target.fullPath,
                      params: params as never,
                    })
                  }
                }}
              >
                <SelectTrigger aria-label={t.pageSections} className="w-full">
                  <SelectValue placeholder={t.pageSections} />
                </SelectTrigger>
                <SelectContent>
                  {groups.map((section, index) => (
                    <SelectGroup key={section.label ?? `section-${index}`}>
                      {section.label && (
                        <SelectLabel>{section.label}</SelectLabel>
                      )}
                      {section.items.map((route) => (
                        <SelectItem key={route.id} value={route.id}>
                          {route.options.staticData?.title ?? route.fullPath}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <nav
              aria-label={t.pageSections}
              data-slot="tab-layout-nav"
              className="hidden min-w-0 flex-col gap-4 md:flex"
            >
              {groups.map((section, index) => (
                <div
                  key={section.label ?? `section-${index}`}
                  data-slot="tab-layout-group"
                  className="flex min-w-0 flex-col gap-1"
                >
                  {section.label && (
                    <p
                      data-slot="tab-layout-group-label"
                      className="px-3 pb-0.5 text-xs font-medium text-muted-foreground"
                    >
                      {section.label}
                    </p>
                  )}
                  {section.items.map((route) => {
                    const Icon = route.options.staticData?.icon
                    const Badge = route.options.staticData?.tab?.badge
                    const isActive = route.id === active
                    return (
                      <Link
                        key={route.id}
                        to={route.fullPath}
                        params={params as never}
                        activeOptions={{ exact: true }}
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                          'flex min-h-9 w-full min-w-0 items-center gap-2.5 rounded-lg px-3 py-2 text-start text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50',
                          isActive
                            ? 'bg-primary/10 font-semibold text-(--primary-hover)'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                        )}
                      >
                        {Icon && (
                          <Icon className="size-4 shrink-0" aria-hidden />
                        )}
                        <span className="min-w-0 flex-1 truncate">
                          {route.options.staticData?.title}
                        </span>
                        {Badge && <Badge />}
                      </Link>
                    )
                  })}
                </div>
              ))}
            </nav>
            <div className="flex min-w-0 flex-col gap-6">{content}</div>
          </div>
        ) : (
          content
        )}
      </PageLayout>
    )
  }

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
      {content}
    </PageLayout>
  )
}
