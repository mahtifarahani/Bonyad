import { createContext, Fragment, type ReactNode, use, useEffect } from 'react'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@bonyad/ui/breadcrumb'
import { Link, useMatch, useMatches } from '@tanstack/react-router'
import { cn } from 'tailwind-variants'

import { useBreadcrumbs } from '../../router'

const WIDTHS = {
  full: undefined,
  wide: 'mx-auto max-w-6xl',
  narrow: 'mx-auto max-w-4xl',
} as const

/** Whether this is inside another `PageLayout`, such as an edit page under a record's `TabLayout`. */
const InsidePageLayout = createContext(false)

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
  children: ReactNode
}

/**
 * Page chrome only: a shadcn `Breadcrumb` from the routes' `head` meta `title` (or
 * `staticData.title`) when the page is nested, the title, a description (or the route's
 * `staticData.description`), actions, then the content. It also sets the document title. To show a
 * loaded record's name in the breadcrumb, set
 * `head: ({ loaderData }) => ({ meta: loaderData ? [{ title: loaderData.name }] : undefined })`
 * on the route. Lists, forms and anything else go inside. Inside another one (a page under a
 * `TabLayout`) it is a section of that page: an `h2`, without a second breadcrumb.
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
 */
export function PageLayout({
  title,
  description,
  actions,
  pager,
  width = 'full',
  children,
}: PageLayoutProps) {
  const crumbs = useBreadcrumbs()
  const nested = use(InsidePageLayout)
  const hasTrail = crumbs.length > 1 && !nested
  const Heading = nested ? 'h2' : 'h1'
  const self = useMatch({ strict: false, select: (match) => match.id })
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
      className={cn('flex w-full min-w-0 flex-col gap-6', WIDTHS[width])}
    >
      <header data-slot="page-header" className="flex flex-col gap-2">
        {(hasTrail || pager) && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            {hasTrail && (
              <Breadcrumb>
                <BreadcrumbList>
                  {crumbs.map((crumb, index) => (
                    <Fragment key={crumb.pathname}>
                      {index > 0 && <BreadcrumbSeparator />}
                      <BreadcrumbItem>
                        {index === crumbs.length - 1 ? (
                          <BreadcrumbPage>{crumb.title}</BreadcrumbPage>
                        ) : (
                          <BreadcrumbLink render={<Link to={crumb.pathname} />}>
                            {crumb.title}
                          </BreadcrumbLink>
                        )}
                      </BreadcrumbItem>
                    </Fragment>
                  ))}
                </BreadcrumbList>
              </Breadcrumb>
            )}
            {pager && <div className="ms-auto shrink-0">{pager}</div>}
          </div>
        )}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div className="min-w-0 flex-1 space-y-1">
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
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {actions}
            </div>
          )}
        </div>
      </header>
      <InsidePageLayout value>{children}</InsidePageLayout>
    </section>
  )
}
