import type { ReactNode } from 'react'

import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { render } from '@testing-library/react'

import { RavandProvider } from '../app'
import { ErrorPage, NotFoundPage } from '../router'

/**
 * A router whose `/page` renders `component`, with Ravand's default error and not-found pages,
 * inside `RavandProvider`.
 */
export function renderPage({
  component,
  url = '/page',
  locale = 'fa-IR',
}: {
  component: () => ReactNode
  url?: string
  locale?: string
}) {
  const root = createRootRoute({
    component: () => (
      <RavandProvider locale={locale} theme={false}>
        <Outlet />
      </RavandProvider>
    ),
  })
  const page = createRoute({
    getParentRoute: () => root,
    path: '/page',
    component,
  })
  const router = createRouter({
    routeTree: root.addChildren([page]),
    history: createMemoryHistory({ initialEntries: [url] }),
    defaultErrorComponent: ErrorPage,
    defaultNotFoundComponent: NotFoundPage,
  })
  render(<RouterProvider router={router} />)
  return router
}
