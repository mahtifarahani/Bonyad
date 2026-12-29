'use client'

import {
  type ComponentProps,
  createContext,
  Fragment,
  type ReactNode,
  use,
  useEffect,
} from 'react'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@bonyad/ui/breadcrumb'
import { IconChevronLeft } from '@tabler/icons-react'
import { Link, useMatch, useMatches } from '@tanstack/react-router'
import { cn } from 'tailwind-variants'

import { useBreadcrumbs } from '../../router'
import { readRememberedListAt } from '../RecordPager/listMemory'

const WIDTHS = {
  full: undefined,
  wide: 'mx-auto max-w-6xl',
  narrow: 'mx-auto max-w-4xl',
} as const

const trimPath = (path: string) => path.replace(/\/+$/, '')

/** Whether this is inside another `PageLayout`, such as an edit page under a record's `TabLayout`. */
const InsidePageLayout = createContext(false)

/** A link to a page of the trail; a list comes back with the filters, sorting and page it last had. */
function CrumbLink({
  pathname,
  ...props
}: { pathname: string } & Omit<ComponentProps<'a'>, 'href'>) {
  // The list is only known at runtime: untyped `search`.
  const search = readRememberedListAt(pathname) as never
  return <Link {...props} to={pathname} search={search} />
}

export interface PageLayoutProps {
  /** Defaults to the current route's `staticData.title`. Pass it for entity names. */
  title?: ReactNode
  /** Text under the title. Defaults to the route's `staticData.description`. */
  description?: ReactNode
  /**
   * Buttons at the end of the header, e.g. "new order". Keep every control here at its default
   * size, so headers match from page to page; `size="sm"` is for inside cards, tables and bars.
   */
  actions?: ReactNode
  /** Previous / next record navigation (`RecordPager`), shown in the top bar beside breadcrumbs. */
  pager?: ReactNode
  /**
   * How much of a wide screen the page takes, header included. `full` (default) for pages with a lot
   * of data: a list, a dashboard, a record's page. A page with little on it is centred: `wide` for a
   * page-long form, `narrow` for settings, a search box or one short form. Use this instead of a
   * `max-w-*` of your own, so no page sits at one edge and the title keeps the content's edge.
   */
  width?: 'full' | 'wide' | 'narrow'
  /**
   * The page takes the height of the screen instead of growing with its content, for a chat, a map or
   * a board. The content is a column: the part that scrolls gets `min-h-0 flex-1 overflow-y-auto`.
   * It needs a parent with a height, which `MainLayout` gives. @default false
   */
  fill?: boolean
  children: ReactNode
}

/**
 * Page chrome only: a shadcn `Breadcrumb` from the routes' `head` meta `title` (or
 * `staticData.title`) when the page is nested, the title, a description (or the route's
 * `staticData.description`), actions, then the content. It also sets the document title. To show a
 * loaded record's name in the breadcrumb, set
 * `head: ({ loaderData }) => ({ meta: loaderData ? [{ title: loaderData.name }] : undefined })`
 * on the route. Lists, forms and anything else go inside. Inside another one (a page under a
 * `TabLayout`) it is a section of that page: an `h2`, without a second breadcrumb. A breadcrumb link
 * to a list that calls `useRememberList` opens it with the filters, sorting and page it last had.
 *
 * @example
 * <PageLayout actions={<CreateOrderButton />}>
 *   …
 * </PageLayout>
 *
 * @example
 * // A page with little on it: centred, not stuck to one side.
 * <PageLayout width="narrow">
 *   <AccountForm />
 * </PageLayout>
 *
 * @example
 * // A chat: the messages scroll, the composer stays at the bottom of the screen.
 * <PageLayout fill>
 *   <div className="min-h-0 flex-1 overflow-y-auto">…</div>
 *   <Composer />
 * </PageLayout>
 */
export function PageLayout({
  title,
  description,
  actions,
  pager,
  width = 'full',
  fill = false,
  children,
}: PageLayoutProps) {
  const crumbs = useBreadcrumbs()
  const nested = use(InsidePageLayout)
  const hasTrail = crumbs.length > 1 && !nested
  const Heading = nested ? 'h2' : 'h1'
  const selfMatch = useMatch({
    strict: false,
    select: (match) => ({ id: match.id, pathname: match.pathname }),
  })
  const self = selfMatch.id
  // On phones, the breadcrumb collapses to a single back link: the nearest crumb above this layout's
  // own path (a record's tab goes back to the list, not to the record). -1 on a top-level page.
  const backCrumbIndex = crumbs.findLastIndex((crumb) =>
    trimPath(selfMatch.pathname).startsWith(`${trimPath(crumb.pathname)}/`),
  )
  const hasBack = hasTrail && backCrumbIndex >= 0
  // The description of the route that names this page: the deepest match, up to the one that
  // renders this layout, with a title or a description (an untitled index route uses its
  // layout's, like the title does).
  const routeDescription = useMatches({
    select: (matches) => {
      const upToSelf = matches.slice(
        0,
        matches.findIndex((match) => match.id === self) + 1,
      )
      return upToSelf.findLast(
        ({ staticData }) =>
          staticData?.title !== undefined ||
          staticData?.description !== undefined,
      )?.staticData?.description
    },
  })
  const subtitle = description ?? routeDescription
  const heading = title ?? crumbs.at(-1)?.title
  const documentTitle =
    typeof heading === 'string' ? heading : crumbs.at(-1)?.title

  useEffect(() => {
    if (documentTitle) document.title = documentTitle
  }, [documentTitle])

  return (
    <section
      data-slot="page-layout"
      data-width={width}
      data-fill={fill || undefined}
      className={cn(
        'flex w-full min-w-0 flex-col gap-6',
        // On a very low screen the page scrolls after all, rather than squeezing its content away.
        fill && 'h-full min-h-80 flex-1',
        WIDTHS[width],
      )}
    >
      <header data-slot="page-header" className="flex shrink-0 flex-col gap-2">
        {(hasTrail || pager) && (
          <div
            data-slot="page-top-bar"
            className={cn(
              'flex items-center justify-between gap-2',
              // Nothing to show on a phone: no parent, and no pager (or one that renders nothing).
              !hasBack &&
                'max-md:not-has-[[data-slot=page-pager]:not(:empty)]:hidden',
            )}
          >
            {hasTrail && (
              <Breadcrumb
                className={cn('min-w-0', !hasBack && 'max-md:hidden')}
              >
                <BreadcrumbList className="min-w-0 flex-nowrap">
                  {crumbs.map((crumb, index) => (
                    <Fragment key={crumb.pathname}>
                      {index > 0 && (
                        <BreadcrumbSeparator className="shrink-0 max-md:hidden" />
                      )}
                      <BreadcrumbItem
                        className={
                          index === backCrumbIndex
                            ? 'min-w-0'
                            : 'min-w-0 max-md:hidden'
                        }
                      >
                        {index === backCrumbIndex ? (
                          <BreadcrumbLink
                            data-slot="page-back-link"
                            className="inline-flex min-w-0 items-center gap-1 max-md:min-h-10"
                            render={<CrumbLink pathname={crumb.pathname} />}
                          >
                            <IconChevronLeft
                              className="size-4 shrink-0 md:hidden rtl:rotate-180"
                              aria-hidden
                            />
                            <span className="truncate">{crumb.title}</span>
                          </BreadcrumbLink>
                        ) : index === crumbs.length - 1 ? (
                          <BreadcrumbPage className="truncate">
                            {crumb.title}
                          </BreadcrumbPage>
                        ) : (
                          <BreadcrumbLink
                            className="truncate"
                            render={<CrumbLink pathname={crumb.pathname} />}
                          >
                            {crumb.title}
                          </BreadcrumbLink>
                        )}
                      </BreadcrumbItem>
                    </Fragment>
                  ))}
                </BreadcrumbList>
              </Breadcrumb>
            )}
            {pager && (
              <div data-slot="page-pager" className="ms-auto shrink-0">
                {pager}
              </div>
            )}
          </div>
        )}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          {/* The title keeps some room beside many actions, which wrap onto more lines instead. */}
          <div className="min-w-0 flex-1 space-y-1 sm:min-w-48">
            <Heading
              className={cn(
                'font-bold tracking-tight break-words',
                nested ? 'text-lg' : 'text-xl sm:text-2xl',
              )}
            >
              {heading}
            </Heading>
            {subtitle && (
              <p className="text-sm leading-relaxed text-muted-foreground break-words">
                {subtitle}
              </p>
            )}
          </div>
          {actions && (
            <div
              data-slot="page-actions"
              className="flex min-w-0 flex-wrap items-center gap-2 sm:justify-end"
            >
              {actions}
            </div>
          )}
        </div>
      </header>
      <InsidePageLayout value>
        {fill ? (
          <div
            data-slot="page-body"
            className="flex min-h-0 flex-1 flex-col gap-6"
          >
            {children}
          </div>
        ) : (
          children
        )}
      </InsidePageLayout>
    </section>
  )
}
