import { QueryClient } from '@tanstack/react-query'
import {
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
import userEvent from '@testing-library/user-event'
import { describe, expect, it, onTestFinished } from 'vitest'

import { RavandProvider } from '../../app'
import { type RavandAuth, type RavandRouterContext } from '../../router'
import { renderApp } from '../../test/renderApp'
import { PageLayout } from '../PageLayout/PageLayout'
import { MainLayout } from './MainLayout'

const press = (init: KeyboardEventInit) =>
  fireEvent.keyDown(document.activeElement ?? document.body, init)

describe('MainLayout shortcuts', () => {
  it('toggles the sidebar once on Mod+B', async () => {
    renderApp('/orders')
    await screen.findByRole('heading', { name: 'سفارش‌ها' })
    const wrapper = () =>
      document.querySelector('[data-slot="sidebar"][data-state]')
    expect(wrapper()?.getAttribute('data-state')).toBe('expanded')
    press({ key: 'b', code: 'KeyB', ctrlKey: true })
    await waitFor(() =>
      expect(wrapper()?.getAttribute('data-state')).toBe('collapsed'),
    )
  })

  it("opens a route from its staticData.hotkey, and a tab's on its sibling", async () => {
    const router = renderApp('/orders/7')
    await screen.findByText('محتوای خلاصه')
    press({ key: 'g', code: 'KeyG' })
    press({ key: 'i', code: 'KeyI' })
    await screen.findByText('محتوای اقلام')
    expect(router.state.location.pathname).toBe('/orders/7/items')
  })

  it('lists the page’s shortcuts on ?', async () => {
    renderApp('/orders')
    await screen.findByRole('heading', { name: 'سفارش‌ها' })
    press({ key: '?', code: 'Slash', shiftKey: true })
    const dialog = await screen.findByRole('dialog', {
      name: 'میانبرهای صفحه‌کلید',
    })
    expect(dialog.textContent).toContain('باز و بسته کردن منو')
    expect(dialog.textContent).toContain('رفتن به سفارش‌ها')
    expect(dialog.textContent).not.toContain('رفتن به اقلام')
  })

  it('keeps the brand visible in the mobile header slot', async () => {
    renderApp('/orders')
    await screen.findByRole('heading', { name: 'سفارش‌ها' })
    const mobileBrand = document.querySelector(
      '[data-slot="main-header-brand"]',
    )
    expect(mobileBrand?.textContent).toBe('پنل')
    expect(mobileBrand?.className).toContain('md:hidden')
  })

  it('omits bottom navigation by default', async () => {
    renderApp('/orders', ['orders.read', 'reports.read'])
    await screen.findByRole('heading', { name: 'سفارش‌ها' })
    expect(
      screen.queryByRole('navigation', { name: 'ناوبری موبایل' }),
    ).toBeNull()
  })

  it('renders mobile-only floating bottom navigation when enabled', async () => {
    renderApp('/orders', ['orders.read', 'reports.read'], {
      bottomNavigation: true,
    })
    const bottomNav = await screen.findByRole('navigation', {
      name: 'ناوبری موبایل',
    })
    expect(bottomNav.className).toContain('md:hidden')
    expect(bottomNav.getAttribute('data-variant')).toBe('floating')
    const activeLink = bottomNav.querySelector('[aria-current="page"]')
    expect(activeLink?.textContent).toContain('سفارش‌ها')
  })

  it('shows a More button with an active dot when routes overflow maxItems in docked mode', async () => {
    const auth: RavandAuth = {
      isAuthenticated: () => true,
      can: () => true,
      loginPath: '/login',
    }
    const root = createRootRouteWithContext<RavandRouterContext>()({
      component: () => (
        <RavandProvider locale="fa-IR">
          <Outlet />
        </RavandProvider>
      ),
    })
    const app = createRoute({
      getParentRoute: () => root,
      id: 'app',
      component: () => (
        <MainLayout
          brand="پنل"
          bottomNavigation={{ variant: 'docked', maxItems: 2 }}
        />
      ),
    })
    const home = createRoute({
      getParentRoute: () => app,
      path: '/',
      staticData: { title: 'داشبورد', menu: { order: 1 } },
      component: () => <PageLayout>خانه</PageLayout>,
    })
    const orders = createRoute({
      getParentRoute: () => app,
      path: 'orders',
      staticData: { title: 'سفارش‌ها', menu: { order: 2 } },
      component: () => <PageLayout>سفارش‌ها</PageLayout>,
    })
    const reports = createRoute({
      getParentRoute: () => app,
      path: 'reports',
      staticData: { title: 'گزارش‌ها', menu: { order: 3 } },
      component: () => <PageLayout>گزارش‌ها</PageLayout>,
    })
    const router = createRouter({
      routeTree: root.addChildren([app.addChildren([home, orders, reports])]),
      history: createMemoryHistory({ initialEntries: ['/reports'] }),
      context: { queryClient: new QueryClient(), auth },
    })
    render(<RouterProvider router={router} />)

    const bottomNav = await screen.findByRole('navigation', {
      name: 'ناوبری موبایل',
    })
    expect(bottomNav.getAttribute('data-variant')).toBe('docked')
    expect(bottomNav.textContent).toContain('داشبورد')
    expect(bottomNav.textContent).not.toContain('سفارش‌ها')
    expect(bottomNav.textContent).toContain('بیشتر')
    // Active route (/reports) is in the overflow menu, so the More icon shows a dot badge.
    expect(
      bottomNav.querySelector(
        '[data-slot="bottom-navigation-badge"][data-variant="dot"]',
      ),
    ).not.toBeNull()
  })

  it('marks only the deepest matching menu item, not its parent path', async () => {
    const root = createRootRouteWithContext<RavandRouterContext>()({
      component: () => (
        <RavandProvider locale="fa-IR">
          <Outlet />
        </RavandProvider>
      ),
    })
    const app = createRoute({
      getParentRoute: () => root,
      id: 'app',
      component: () => <MainLayout bottomNavigation />,
    })
    const page = (path: string, title: string, order: number) =>
      createRoute({
        getParentRoute: () => app,
        path,
        staticData: { title, menu: { order } },
        component: () => <PageLayout>{title}</PageLayout>,
      })
    const router = createRouter({
      routeTree: root.addChildren([
        app.addChildren([
          page('leaves', 'مرخصی‌های من', 1),
          page('leaves/requests', 'بررسی درخواست‌ها', 2),
        ]),
      ]),
      history: createMemoryHistory({ initialEntries: ['/leaves/requests'] }),
      context: {
        queryClient: new QueryClient(),
        auth: {
          isAuthenticated: () => true,
          can: () => true,
          loginPath: '/login',
        },
      },
    })
    render(<RouterProvider router={router} />)

    await screen.findByRole('heading', { name: 'بررسی درخواست‌ها' })
    const slot = ':is([data-slot^="sidebar-menu"], [data-slot^="bottom-nav"])'
    for (const state of ['[data-active]', '[aria-current="page"]']) {
      const active = document.querySelectorAll(slot + state)
      expect([...active].map((item) => item.textContent)).toEqual([
        'بررسی درخواست‌ها',
        'بررسی درخواست‌ها',
      ])
    }
  })

  it('opens the whole menu in a bottom drawer from "More" and closes it on navigation', async () => {
    const width = window.innerWidth
    onTestFinished(() => {
      window.innerWidth = width
    })
    window.innerWidth = 390

    const root = createRootRouteWithContext<RavandRouterContext>()({
      component: () => (
        <RavandProvider locale="fa-IR">
          <Outlet />
        </RavandProvider>
      ),
    })
    const app = createRoute({
      getParentRoute: () => root,
      id: 'app',
      component: () => <MainLayout bottomNavigation={{ maxItems: 2 }} />,
    })
    const pages = ['داشبورد', 'سفارش‌ها', 'گزارش‌ها'].map((title, order) =>
      createRoute({
        getParentRoute: () => app,
        path: `page-${order}`,
        staticData: { title, menu: { order } },
        component: () => <PageLayout>{title}</PageLayout>,
      }),
    )
    const router = createRouter({
      routeTree: root.addChildren([app.addChildren(pages)]),
      history: createMemoryHistory({ initialEntries: ['/page-0'] }),
      context: {
        queryClient: new QueryClient(),
        auth: {
          isAuthenticated: () => true,
          can: () => true,
          loginPath: '/login',
        } satisfies RavandAuth,
      },
    })
    render(<RouterProvider router={router} />)

    await userEvent.click(await screen.findByRole('button', { name: 'بیشتر' }))
    const drawer = await screen.findByRole('dialog', { name: 'منوی اصلی' })
    expect(within(drawer).getAllByRole('link')).toHaveLength(3)

    await userEvent.click(within(drawer).getByRole('link', { name: 'سفارش‌ها' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(router.state.location.pathname).toBe('/page-1')
  })
})
