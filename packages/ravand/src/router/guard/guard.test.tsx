import type { QueryClient } from '@tanstack/react-query'

import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import type { RavandRouterContext } from '../types'
import { AccessDeniedError, guard } from './guard'

function setup({ loggedIn = true, perms = ['orders.read'], url = '/' } = {}) {
  const root = createRootRouteWithContext<RavandRouterContext>()({
    errorComponent: ({ error }) => (
      <p>{error instanceof AccessDeniedError ? 'دسترسی ندارید' : 'خطا'}</p>
    ),
  })
  const login = createRoute({
    getParentRoute: () => root,
    path: '/login',
    component: () => <p>ورود</p>,
  })
  // The protected layout carries the only guard; pages only declare staticData.
  const app = createRoute({
    getParentRoute: () => root,
    id: 'app',
    beforeLoad: guard(),
    component: Outlet,
  })
  const orders = createRoute({
    getParentRoute: () => app,
    path: '/orders',
    staticData: { title: 'سفارش‌ها', permission: 'orders.read' },
    component: () => <p>صفحه سفارش‌ها</p>,
  })
  const reports = createRoute({
    getParentRoute: () => app,
    path: '/reports',
    staticData: { title: 'گزارش‌ها', permission: 'reports.read' },
    component: () => <p>گزارش</p>,
  })
  const reportDetail = createRoute({
    getParentRoute: () => reports,
    path: '$id',
    component: () => <p>جزئیات گزارش</p>,
  })
  const history = createMemoryHistory({ initialEntries: [url] })
  const router = createRouter({
    routeTree: root.addChildren([
      login,
      app.addChildren([orders, reports.addChildren([reportDetail])]),
    ]),
    history,
    context: {
      queryClient: {} as QueryClient,
      auth: {
        isAuthenticated: () => loggedIn,
        can: (p) => perms.includes(p),
        loginPath: '/login',
      },
    },
  })
  render(<RouterProvider router={router} />)
  return { history }
}

describe('guard', () => {
  it('redirects signed-out users to login with ?redirect=', async () => {
    const { history } = setup({ loggedIn: false, url: '/orders' })
    expect(await screen.findByText('ورود')).toBeTruthy()
    expect(history.location.search).toBe('?redirect=%2Forders')
  })

  it('lets permitted users in', async () => {
    setup({ url: '/orders' })
    expect(await screen.findByText('صفحه سفارش‌ها')).toBeTruthy()
  })

  it('denies a page whose staticData.permission the user lacks', async () => {
    setup({ url: '/reports' })
    expect(await screen.findByText('دسترسی ندارید')).toBeTruthy()
  })

  it('denies child pages of a forbidden route too', async () => {
    setup({ url: '/reports/7' })
    expect(await screen.findByText('دسترسی ندارید')).toBeTruthy()
  })
})
