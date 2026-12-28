'use client'

import { useMatches } from '@tanstack/react-router'

export interface Breadcrumb {
  /** The route's `staticData.title`, or its `head` meta `title` (from `loaderData`) when set. */
  title: string
  /** The matched URL path, ready for `Link to`. */
  pathname: string
}

function headTitle(meta: unknown): string | undefined {
  if (!Array.isArray(meta)) return undefined
  for (const entry of meta) {
    if (
      entry &&
      typeof entry === 'object' &&
      'title' in entry &&
      typeof entry.title === 'string' &&
      entry.title
    ) {
      return entry.title
    }
  }
  return undefined
}

/**
 * The trail of the current page: every matched route with a `staticData.title`, outermost first. Consecutive routes with the same title (a layout and its
 * index route) appear once. For a record detail route, return
 * `head: ({ loaderData }) => ({ meta: loaderData ? [{ title: loaderData.name }] : undefined })`
 * so its crumb shows the loaded name instead of `staticData.title`.
 *
 * @example
 * const crumbs = useBreadcrumbs() // [{ title: 'سفارش‌ها', pathname: '/orders' }, { title: 'ORD-1000', pathname: '/orders/1' }]
 */
export function useBreadcrumbs(): Breadcrumb[] {
  return useMatches({
    select: (matches) =>
      matches.reduce<Breadcrumb[]>((crumbs, match) => {
        // Only routes titled in staticData are crumbs: a root `head` title names the app.
        if (!match.staticData?.title) return crumbs
        const title = headTitle(match.meta) ?? match.staticData.title
        if (crumbs.at(-1)?.title === title)
          crumbs[crumbs.length - 1] = { title, pathname: match.pathname }
        else crumbs.push({ title, pathname: match.pathname })
        return crumbs
      }, []),
  })
}
