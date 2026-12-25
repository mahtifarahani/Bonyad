import type { ReactNode } from 'react'

import { QueryClient } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { render } from '@testing-library/react'

import { RavandProvider } from '../app'
import {
  MainLayout,
  type MainLayoutBottomNavOptions,
  MainLayoutError,
  PageLayout,
  TabLayout,
} from '../layouts'
import { guard, type RavandAuth, type RavandRouterContext } from '../router'

/**
 * A small panel: a guarded layout with a menu, an orders list, an order page with three tabs
 * (one needs a permission the user lacks), a customer page that is `component: TabLayout` alone,
 * and a reports page the user may not open.
 */
export function renderApp(
  url: string,
  granted = ['orders.read'],
  {
    locale = 'fa-IR',
    toolbar,
    bottomNavigation,
  }: {
    locale?: string
    toolbar?: ReactNode
    bottomNavigation?: boolean | MainLayoutBottomNavOptions
  } = {},
) {
  const auth: RavandAuth = {
    isAuthenticated: () => true,
    can: (permission) => granted.includes(permission),
    loginPath: '/login',
  }
  const root = createRootRouteWithContext<RavandRouterContext>()({
    component: () => (
      <RavandProvider
        locale={locale}
        hotkeys={{ defaultOptions: { platform: 'windows' } }}
      >
        <Outlet />
      </RavandProvider>
    ),
  })
  const app = createRoute({
    getParentRoute: () => root,
    id: 'app',
    beforeLoad: guard(),
    component: () => (
      <MainLayout
        brand="پنل"
        toolbar={toolbar}
        bottomNavigation={bottomNavigation}
      />
    ),
    errorComponent: (props) => (
      <MainLayoutError
        {...props}
        brand="پنل"
        bottomNavigation={bottomNavigation}
      />
    ),
  })
  const orders = createRoute({
    getParentRoute: () => app,
    path: 'orders',
    staticData: {
      title: 'سفارش‌ها',
      description: 'همهٔ سفارش‌های فروشگاه',
      menu: { order: 1 },
      hotkey: ['G', 'O'],
    },
    component: () => <PageLayout>فهرست</PageLayout>,
  })
  const order = createRoute({
    getParentRoute: () => orders,
    path: '$id',
    staticData: { title: 'سفارش' },
    component: () => <TabLayout title="سفارش ORD-1000" />,
  })
  const summary = createRoute({
    getParentRoute: () => order,
    path: '/',
    staticData: { title: 'خلاصه', tab: { order: 1 } },
    component: () => <p>محتوای خلاصه</p>,
  })
  const items = createRoute({
    getParentRoute: () => order,
    path: 'items',
    staticData: {
      title: 'اقلام',
      description: 'اقلام این سفارش',
      tab: { order: 2 },
      hotkey: ['G', 'I'],
    },
    component: () => <p>محتوای اقلام</p>,
  })
  const audit = createRoute({
    getParentRoute: () => order,
    path: 'audit',
    staticData: {
      title: 'تاریخچه',
      tab: { order: 3 },
      permission: 'orders.audit',
    },
    component: () => <p>محتوای تاریخچه</p>,
  })
  const customer = createRoute({
    getParentRoute: () => app,
    path: 'customers/$id',
    staticData: { title: 'مشتری', description: 'پروندهٔ مشتری' },
    component: TabLayout,
  })
  const profile = createRoute({
    getParentRoute: () => customer,
    path: '/',
    staticData: { title: 'نمایه', tab: { order: 1 } },
    component: () => <p>محتوای نمایه</p>,
  })
  const reports = createRoute({
    getParentRoute: () => app,
    path: 'reports',
    staticData: {
      title: 'گزارش‌ها',
      menu: { order: 2 },
      permission: 'reports.read',
    },
    component: () => <PageLayout>گزارش</PageLayout>,
  })
  // `orders` has its own page and children: render the list only on the exact path.
  orders.update({
    component: function Orders() {
      return <Outlet />
    },
  })
  const ordersIndex = createRoute({
    getParentRoute: () => orders,
    path: '/',
    component: () => <PageLayout>فهرست</PageLayout>,
  })
  const router = createRouter({
    routeTree: root.addChildren([
      app.addChildren([
        orders.addChildren([
          ordersIndex,
          order.addChildren([summary, items, audit]),
        ]),
        customer.addChildren([profile]),
        reports,
      ]),
    ]),
    history: createMemoryHistory({ initialEntries: [url] }),
    context: { queryClient: new QueryClient(), auth },
  })
  render(<RouterProvider router={router} />)
  return router
}
