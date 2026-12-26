import type { QueryClient } from '@tanstack/react-query'

import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { RavandProvider } from '../../app'
import type { RavandRouterContext } from '../types'
import { useRouteHotkeys } from './useRouteHotkeys'

function Shell() {
  useRouteHotkeys()
  return <Outlet />
}

function renderRoutes(url: string) {
  const root = createRootRouteWithContext<RavandRouterContext>()({
    component: () => (
      <RavandProvider locale="fa-IR">
        <Shell />
      </RavandProvider>
    ),
  })
  const page = (path: string) => () => <h1>{path}</h1>
  const orders = createRoute({
    getParentRoute: () => root,
    path: '/orders',
    staticData: { title: 'سفارش‌ها', hotkey: ['G', 'O'] },
    component: () => <Outlet />,
  })
  const ordersIndex = createRoute({
    getParentRoute: () => orders,
    path: '/',
    component: page('orders'),
  })
  const order = createRoute({
    getParentRoute: () => orders,
    path: '$id',
    component: () => <Outlet />,
  })
  const orderIndex = createRoute({
    getParentRoute: () => order,
    path: '/',
    component: page('order'),
  })
  const items = createRoute({
    getParentRoute: () => order,
    path: 'items',
    staticData: { title: 'اقلام', hotkey: ['G', 'I'] },
    component: page('items'),
  })
  const customer = createRoute({
    getParentRoute: () => root,
    path: '/customers/$id',
    component: () => <Outlet />,
  })
  const settings = createRoute({
    getParentRoute: () => root,
    path: '/settings',
    component: () => <Outlet />,
  })
  const routeTree = root.addChildren([
    createRoute({
      getParentRoute: () => root,
      path: '/',
      component: page('home'),
    }),
    orders.addChildren([ordersIndex, order.addChildren([orderIndex, items])]),
    // Same keys as the order's tab: only the open page's tab gets them.
    customer.addChildren([
      createRoute({
        getParentRoute: () => customer,
        path: 'notes',
        staticData: { title: 'یادداشت‌ها', hotkey: ['G', 'I'] },
        component: page('notes'),
      }),
    ]),
    // Same keys again, on a tab whose path has no params: still only while its page is open.
    settings.addChildren([
      createRoute({
        getParentRoute: () => settings,
        path: 'alerts',
        staticData: { title: 'اعلان‌ها', tab: {}, hotkey: ['G', 'I'] },
        component: page('alerts'),
      }),
    ]),
    createRoute({
      getParentRoute: () => root,
      path: '/reports',
      staticData: {
        title: 'گزارش‌ها',
        permission: 'reports.read',
        hotkey: ['G', 'R'],
      },
      component: page('reports'),
    }),
  ])
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [url] }),
    context: {
      queryClient: {} as QueryClient,
      auth: {
        isAuthenticated: () => true,
        can: (p) => p !== 'reports.read',
        loginPath: '/login',
      },
    },
  })
  render(<RouterProvider router={router} />)
  return router
}

const press = (...keys: string[]) => {
  for (const key of keys)
    fireEvent.keyDown(document.body, {
      key: key.toLowerCase(),
      code: `Key${key}`,
    })
}

describe('useRouteHotkeys', () => {
  it('opens a route on its sequence', async () => {
    const router = renderRoutes('/')
    await screen.findByRole('heading', { name: 'home' })
    press('G', 'O')
    await screen.findByRole('heading', { name: 'orders' })
    expect(router.state.location.pathname).toBe('/orders')
  })

  it('skips routes the user may not open', async () => {
    const router = renderRoutes('/')
    await screen.findByRole('heading', { name: 'home' })
    press('G', 'R')
    await new Promise((r) => setTimeout(r, 50))
    expect(router.state.location.pathname).toBe('/')
  })

  it('uses the current params, and only where they exist', async () => {
    const router = renderRoutes('/orders')
    await screen.findByRole('heading', { name: 'orders' })
    press('G', 'I')
    await new Promise((r) => setTimeout(r, 50))
    expect(router.state.location.pathname).toBe('/orders')

    await router.navigate({
      to: '/orders/$id' as never,
      params: { id: '7' } as never,
    })
    await screen.findByRole('heading', { name: 'order' })
    press('G', 'I')
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/orders/7/items'),
    )
  })
})
