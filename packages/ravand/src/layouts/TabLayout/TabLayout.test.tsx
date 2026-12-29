import { QueryClient } from '@tanstack/react-query'
import {
  type AnyRoute,
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { RavandProvider } from '../../app'
import type { RavandRouterContext } from '../../router'
import { renderApp } from '../../test/renderApp'
import { TabLayout } from './TabLayout'

describe('TabLayout', () => {
  it('shows one tab per child route the user may open, in order, as links', async () => {
    renderApp('/orders/7')
    expect(
      await screen.findByRole('heading', { name: 'سفارش ORD-1000' }),
    ).toBeTruthy()
    const tabs = screen.getAllByRole('tab')
    expect(tabs.map((tab) => tab.textContent)).toEqual(['خلاصه', 'اقلام'])
    expect(tabs[1].getAttribute('href')).toBe('/orders/7/items')
    expect(tabs[0].getAttribute('aria-selected')).toBe('true')
    expect(screen.getByText('محتوای خلاصه')).toBeTruthy()
  })

  it('navigates to the clicked tab and marks it selected', async () => {
    const router = renderApp('/orders/7')
    fireEvent.click(await screen.findByRole('tab', { name: 'اقلام' }))
    expect(await screen.findByText('محتوای اقلام')).toBeTruthy()
    expect(router.state.location.pathname).toBe('/orders/7/items')
    expect(
      screen.getByRole('tab', { name: 'اقلام' }).getAttribute('aria-selected'),
    ).toBe('true')
  })

  it('moves focus with the arrow keys and stays on the page', async () => {
    const router = renderApp('/orders/7')
    const [first, second] = await screen.findAllByRole('tab')
    first.focus()
    fireEvent.keyDown(first, { key: 'ArrowLeft' })
    await waitFor(() => expect(document.activeElement).toBe(second))
    expect(router.state.location.pathname).toBe('/orders/7')
  })

  it('shows a tab that needs a permission to a user who has it', async () => {
    renderApp('/orders/7', ['orders.read', 'orders.audit'])
    expect(await screen.findByRole('tab', { name: 'تاریخچه' })).toBeTruthy()
  })

  it('works as `component: TabLayout`, with title and description from staticData', async () => {
    renderApp('/customers/3')
    expect(await screen.findByRole('heading', { name: 'مشتری' })).toBeTruthy()
    expect(screen.getByText('پروندهٔ مشتری')).toBeTruthy()
    expect(screen.getByRole('tab', { name: 'نمایه' })).toBeTruthy()
    expect(screen.getByText('محتوای نمایه')).toBeTruthy()
  })

  it('shows no empty tab bar when the route has no tabs to show', async () => {
    const router = renderApp('/orders')
    await waitFor(() => expect(router.state.status).toBe('idle'))
    const routes: Record<string, AnyRoute> = router.routesById
    const id = router.state.matches.at(-1)!.routeId
    routes[id].update({
      component: () => <TabLayout title="بدون تب">محتوا</TabLayout>,
    })
    await router.invalidate()
    expect(await screen.findByRole('heading', { name: 'بدون تب' })).toBeTruthy()
    expect(screen.queryByRole('tablist')).toBeNull()
  })

  it('shows beforeTabs between the header and the tabs', async () => {
    const router = renderApp('/customers/3')
    await screen.findByText('پروندهٔ مشتری')
    const routes: Record<string, AnyRoute> = router.routesById
    routes['/app/customers/$id'].update({
      component: () => <TabLayout beforeTabs={<p>گام ۲ از ۳</p>} />,
    })
    await router.invalidate()
    const steps = await screen.findByText('گام ۲ از ۳')
    const after = Node.DOCUMENT_POSITION_FOLLOWING
    expect(
      screen.getByRole('heading').compareDocumentPosition(steps) & after,
    ).toBeTruthy()
    expect(
      steps.compareDocumentPosition(screen.getByRole('tablist')) & after,
    ).toBeTruthy()
  })

  it('lets an explicit description win over staticData', async () => {
    const router = renderApp('/customers/3')
    await screen.findByText('پروندهٔ مشتری')
    // The same route, rendered with a description prop.
    const routes: Record<string, AnyRoute> = router.routesById
    routes['/app/customers/$id'].update({
      component: () => <TabLayout description="توضیح صریح" />,
    })
    await router.invalidate()
    expect(await screen.findByText('توضیح صریح')).toBeTruthy()
    expect(screen.queryByText('پروندهٔ مشتری')).toBeNull()
  })

  it('renders a grouped start-aligned vertical menu with a phone select when orientation="vertical"', async () => {
    const root = createRootRouteWithContext<RavandRouterContext>()({
      component: () => (
        <RavandProvider locale="fa-IR">
          <Outlet />
        </RavandProvider>
      ),
    })
    const settings = createRoute({
      getParentRoute: () => root,
      path: 'settings',
      staticData: { title: 'تنظیمات' },
      component: () => <TabLayout orientation="vertical" />,
    })
    const general = createRoute({
      getParentRoute: () => settings,
      path: '/',
      staticData: { title: 'عمومی', tab: { order: 1, group: 'فروشگاه' } },
      component: () => <div>صفحه عمومی</div>,
    })
    const notifications = createRoute({
      getParentRoute: () => settings,
      path: 'notifications',
      staticData: { title: 'اعلان‌ها', tab: { order: 2, group: 'فروشگاه' } },
      component: () => <div>صفحه اعلان‌ها</div>,
    })
    const security = createRoute({
      getParentRoute: () => settings,
      path: 'security',
      staticData: {
        title: 'امنیت',
        tab: { order: 3, group: 'دسترسی و امنیت' },
      },
      component: () => <div>صفحه امنیت</div>,
    })
    const denied = createRoute({
      getParentRoute: () => settings,
      path: 'billing',
      staticData: {
        title: 'صورتحساب',
        permission: 'billing.read',
        tab: { order: 4, group: 'مالی' },
      },
      component: () => <div>صفحه مالی</div>,
    })
    const router = createRouter({
      routeTree: root.addChildren([
        settings.addChildren([general, notifications, security, denied]),
      ]),
      history: createMemoryHistory({ initialEntries: ['/settings'] }),
      context: {
        queryClient: new QueryClient(),
        auth: {
          isAuthenticated: () => true,
          can: (p) => p !== 'billing.read',
          loginPath: '/login',
        },
      },
    })
    render(<RouterProvider router={router} />)

    expect(await screen.findByText('صفحه عمومی')).toBeTruthy()
    expect(screen.queryByRole('tablist')).toBeNull()
    const nav = screen.getByRole('navigation', { name: 'بخش‌های صفحه' })
    const groupLabels = [
      ...nav.querySelectorAll('[data-slot="tab-layout-group-label"]'),
    ].map((el) => el.textContent)
    // Denied group 'مالی' is omitted.
    expect(groupLabels).toEqual(['فروشگاه', 'دسترسی و امنیت'])

    const activeLink = within(nav).getByRole('link', { name: 'عمومی' })
    expect(activeLink.getAttribute('aria-current')).toBe('page')
    expect(activeLink.className).toContain('text-start')

    // Mobile fallback select is present and labelled.
    expect(screen.getByRole('combobox', { name: 'بخش‌های صفحه' })).toBeTruthy()

    // Clicking a link in the second menu navigates and updates aria-current.
    fireEvent.click(within(nav).getByRole('link', { name: 'امنیت' }))
    expect(await screen.findByText('صفحه امنیت')).toBeTruthy()
    expect(router.state.location.pathname).toBe('/settings/security')
    expect(
      within(nav)
        .getByRole('link', { name: 'امنیت' })
        .getAttribute('aria-current'),
    ).toBe('page')
  })

  it.each(['horizontal', 'vertical'] as const)(
    'clears the active %s navigation when the current route is filtered',
    async (orientation) => {
      const router = renderApp('/orders/7/items')
      await screen.findByText('محتوای اقلام')
      const routes: Record<string, AnyRoute> = router.routesById
      routes['/app/orders/$id'].update({
        component: () => (
          <TabLayout
            orientation={orientation}
            filterTabs={(tab) => tab.title !== 'اقلام'}
          />
        ),
      })
      await router.invalidate()
      await screen.findByText('خلاصه')
      expect(
        screen.queryByRole('link', { name: 'خلاصه', current: 'page' }),
      ).toBeNull()
      expect(
        screen.queryByRole('tab', { name: 'خلاصه', selected: true }),
      ).toBeNull()
      expect(
        screen.queryByRole('combobox', { name: 'بخش‌های صفحه' })?.textContent,
      ).toBe(orientation === 'vertical' ? 'بخش‌های صفحه' : undefined)
      expect(screen.getByText('محتوای اقلام')).toBeTruthy()
      expect(router.state.location.pathname).toBe('/orders/7/items')
    },
  )

  it.each(['horizontal', 'vertical'] as const)(
    'rechecks permission for the active %s tab when the router is invalidated',
    async (orientation) => {
      const granted = ['orders.read', 'orders.audit']
      const router = renderApp('/orders/7/audit', granted)
      await screen.findByText('محتوای تاریخچه')
      const routes: Record<string, AnyRoute> = router.routesById
      routes['/app/orders/$id'].update({
        component: () => <TabLayout orientation={orientation} />,
      })
      await router.invalidate()
      await screen.findByText('محتوای تاریخچه')
      granted.pop()
      await router.invalidate()
      await waitFor(() =>
        expect(screen.queryByText('محتوای تاریخچه')).toBeNull(),
      )
      expect(
        router.state.matches.some((match) => match.status === 'error'),
      ).toBe(true)
    },
  )

  it('hides tabs using runtime filterTabs predicate in addition to permission', async () => {
    const router = renderApp('/orders/7', ['orders.read', 'orders.audit'])
    expect(await screen.findByRole('tab', { name: 'تاریخچه' })).toBeTruthy()

    const routes: Record<string, AnyRoute> = router.routesById
    routes['/app/orders/$id'].update({
      component: () => (
        <TabLayout
          title="سفارش"
          filterTabs={(tab) => tab.title !== 'تاریخچه'}
        />
      ),
    })
    await router.invalidate()
    await waitFor(() =>
      expect(screen.queryByRole('tab', { name: 'تاریخچه' })).toBeNull(),
    )
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'خلاصه',
      'اقلام',
    ])
  })
})
