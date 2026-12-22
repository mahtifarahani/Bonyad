import type { QueryClient } from '@tanstack/react-query'

import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import type { RavandRouterContext } from '../types'
import { useMenu } from './useMenu'

function Menu() {
  return (
    <ul>
      {useMenu().map((item) => (
        <li key={item.to}>{item.title}</li>
      ))}
    </ul>
  )
}

describe('useMenu', () => {
  it('lists permitted menu routes in order, skipping param routes', async () => {
    const root = createRootRouteWithContext<RavandRouterContext>()()
    const routes = [
      createRoute({ getParentRoute: () => root, path: '/', component: Menu }),
      createRoute({
        getParentRoute: () => root,
        path: '/orders',
        staticData: {
          title: 'سفارش‌ها',
          permission: 'orders.read',
          menu: { order: 2 },
        },
      }),
      // A list needs every permission in it.
      createRoute({
        getParentRoute: () => root,
        path: '/refunds',
        staticData: {
          title: 'بازپرداخت‌ها',
          permission: ['orders.read', 'orders.refund'],
          menu: { order: 3 },
        },
      }),
      createRoute({
        getParentRoute: () => root,
        path: '/reports',
        staticData: {
          title: 'گزارش‌ها',
          permission: 'reports.read',
          menu: { order: 1 },
        },
      }),
      createRoute({
        getParentRoute: () => root,
        path: '/dashboard',
        staticData: { title: 'داشبورد', menu: { order: 0 } },
      }),
      createRoute({
        getParentRoute: () => root,
        path: '/orders/$id',
        staticData: { title: 'جزئیات', menu: {} },
      }),
    ]
    const router = createRouter({
      routeTree: root.addChildren(routes),
      history: createMemoryHistory(),
      context: {
        queryClient: {} as QueryClient,
        auth: {
          isAuthenticated: () => true,
          can: (p) => p === 'orders.read',
          loginPath: '/login',
        },
      },
    })
    render(<RouterProvider router={router} />)
    await waitFor(() =>
      expect(
        screen.getAllByRole('listitem').map((li) => li.textContent),
      ).toEqual(['داشبورد', 'سفارش‌ها']),
    )
  })
})
