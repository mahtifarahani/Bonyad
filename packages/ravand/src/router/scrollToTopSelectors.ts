/**
 * What a new page scrolls to its top, for TanStack's `createRouter`: `MainLayout`'s content, and a
 * phone drawer that is closing. Use it with `scrollRestoration: true`.
 *
 * @example
 * export const router = createRouter({
 *   routeTree,
 *   context: { queryClient, auth },
 *   scrollRestoration: true,
 *   scrollToTopSelectors,
 * })
 */
export const scrollToTopSelectors: string[] = [
  '[data-slot="main-content"]',
  // A drawer is shown by scrolling its viewport. The router remembers that as a page's scroll, and
  // after a menu link is followed it would lift the closing drawer up again.
  '[data-slot="drawer-viewport"]:has([data-ending-style])',
]
