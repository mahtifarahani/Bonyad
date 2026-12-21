import { useMatches } from '@tanstack/react-router'

export interface Breadcrumb {
  /** The route's `staticData.title`. */
  title: string
  /** The matched URL path, ready for `Link to`. */
  pathname: string
}

/**
 * The trail of the current page: every matched route with a `staticData.title`, outermost first.
 * Consecutive routes with the same title (a layout and its index route) appear once.
 *
 * @example
 * const crumbs = useBreadcrumbs() // [{ title: 'سفارش‌ها', pathname: '/orders' }, …]
 */
export function useBreadcrumbs(): Breadcrumb[] {
  return useMatches({
    select: (matches) =>
      matches.reduce<Breadcrumb[]>((crumbs, match) => {
        const title = match.staticData?.title
        if (!title) return crumbs
        if (crumbs.at(-1)?.title === title)
          crumbs[crumbs.length - 1] = { title, pathname: match.pathname }
        else crumbs.push({ title, pathname: match.pathname })
        return crumbs
      }, []),
  })
}
