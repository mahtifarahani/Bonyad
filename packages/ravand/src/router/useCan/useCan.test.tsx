import { QueryClient } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { act, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { RavandProvider } from '../../app'
import { TabLayout } from '../../layouts/TabLayout/TabLayout'
import type { RavandRouterContext } from '../types'
import { useCan } from './useCan'

describe('useCan', () => {
  it('re-renders buttons and TabLayout tabs when router.invalidate() runs after a role change', async () => {
    const permissions = new Set<string>(['orders.read'])
    const auth = {
      isAuthenticated: () => true,
      can: (permission: string) => permissions.has(permission),
      loginPath: '/login',
    }

    const root = createRootRouteWithContext<RavandRouterContext>()({
      component: () => (
        <RavandProvider locale="fa-IR">
          <Outlet />
        </RavandProvider>
      ),
    })

    function OrderDetail() {
      const can = useCan()
      return (
        <TabLayout
          title="سفارش ۱"
          actions={
            can('orders.write') ? (
              <button type="button">حذف سفارش</button>
            ) : null
          }
        />
      )
    }

    const detail = createRoute({
      getParentRoute: () => root,
      path: '/orders/$id',
      staticData: { title: 'سفارش' },
      component: OrderDetail,
    })
    const summary = createRoute({
      getParentRoute: () => detail,
      path: '/',
      staticData: { title: 'خلاصه', tab: { order: 1 } },
      component: () => <p>متن خلاصه</p>,
    })
    const edit = createRoute({
      getParentRoute: () => detail,
      path: 'edit',
      staticData: {
        title: 'ویرایش',
        tab: { order: 2 },
        permission: 'orders.write',
      },
      component: () => <p>فرم ویرایش</p>,
    })

    const router = createRouter({
      routeTree: root.addChildren([detail.addChildren([summary, edit])]),
      context: { queryClient: new QueryClient(), auth },
      history: createMemoryHistory({ initialEntries: ['/orders/1'] }),
    })

    render(<RouterProvider router={router} />)
    expect(await screen.findByText('متن خلاصه')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'حذف سفارش' })).toBeNull()
    expect(screen.queryByRole('tab', { name: 'ویرایش' })).toBeNull()

    // Grant write permission outside React and invalidate the router (no navigation).
    permissions.add('orders.write')
    await act(async () => {
      await router.invalidate()
    })

    expect(
      await screen.findByRole('button', { name: 'حذف سفارش' }),
    ).toBeTruthy()
    expect(screen.getByRole('tab', { name: 'ویرایش' })).toBeTruthy()

    // Revoke write permission and invalidate again.
    permissions.delete('orders.write')
    await act(async () => {
      await router.invalidate()
    })

    expect(screen.queryByRole('button', { name: 'حذف سفارش' })).toBeNull()
    expect(screen.queryByRole('tab', { name: 'ویرایش' })).toBeNull()
  })
})
