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
import { describe, expect, it, onTestFinished, vi } from 'vitest'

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

  it("shows a route's menu.badge in the sidebar and the bottom bar", async () => {
    const root = createRootRouteWithContext<RavandRouterContext>()({
      component: () => (
        <RavandProvider locale="fa-IR">
          <MainLayout bottomNavigation />
        </RavandProvider>
      ),
    })
    const router = createRouter({
      routeTree: root.addChildren([
        createRoute({
          getParentRoute: () => root,
          path: 'flows',
          staticData: {
            title: 'فلوها',
            icon: () => <svg />,
            menu: { badge: () => <b>۳</b> },
          },
          component: () => <PageLayout>فلوها</PageLayout>,
        }),
      ]),
      history: createMemoryHistory({ initialEntries: ['/flows'] }),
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

    // In the link, so its name says the count too.
    expect(
      await screen.findAllByRole('link', { name: /فلوها.*۳/ }),
    ).not.toEqual([])
    for (const slot of ['sidebar-menu-button', 'bottom-navigation-icon'])
      expect(document.querySelector(`[data-slot="${slot}"] b`)).not.toBeNull()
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

describe('MainLayout mobile sidebar drawer (without bottomNavigation)', () => {
  function setPhoneViewport() {
    const width = window.innerWidth
    const matchMedia = window.matchMedia
    onTestFinished(() => {
      window.innerWidth = width
      window.matchMedia = matchMedia
    })
    window.innerWidth = 390
    window.matchMedia = (query: string) =>
      ({
        matches: query.includes('max-width: 767px'),
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList
  }

  function renderPhonePanel(
    initialPath = '/orders',
    options: { brand?: React.ReactNode } = {},
  ) {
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
      component: () => <MainLayout brand={options.brand ?? 'پنل'} />,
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
          page('orders', 'سفارش‌ها', 1),
          page('reports', 'گزارش‌ها', 2),
          page('leaves', 'مرخصی‌ها', 3),
          page('leaves/requests', 'درخواست‌های مرخصی', 4),
        ]),
      ]),
      history: createMemoryHistory({ initialEntries: [initialPath] }),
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
    return router
  }

  const sidebarTrigger = () =>
    screen.getByRole('button', { name: 'باز و بسته کردن منوی کناری' })

  it('keeps the drawer open when the app blocks the navigation', async () => {
    setPhoneViewport()
    const router = renderPhonePanel()
    await userEvent.click(
      await screen.findByRole('button', { name: 'باز و بسته کردن منوی کناری' }),
    )
    const drawer = await screen.findByRole('dialog')
    const blocked = vi.fn<() => Promise<boolean>>(async () => true)
    const unblock = router.history.block({ blockerFn: blocked })
    const link = within(drawer).getByRole('link', { name: 'گزارش‌ها' })
    await userEvent.click(link)
    await waitFor(() => expect(blocked).toHaveBeenCalled())
    expect(router.state.location.pathname).toBe('/orders')
    expect(screen.queryByRole('dialog')).not.toBeNull()

    unblock()
    await userEvent.click(link)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(router.state.location.pathname).toBe('/reports')
  })

  it('closes the mobile sidebar drawer when a menu link is followed and restores focus', async () => {
    setPhoneViewport()
    const user = userEvent.setup()
    const router = renderPhonePanel('/orders')
    await screen.findByRole('heading', { name: 'سفارش‌ها' })

    const trigger = sidebarTrigger()
    await user.click(trigger)
    const drawer = await screen.findByRole('dialog', { name: 'منوی کناری' })

    await user.click(within(drawer).getByRole('link', { name: 'گزارش‌ها' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(router.state.location.pathname).toBe('/reports')
    await screen.findByRole('heading', { name: 'گزارش‌ها' })
    expect(document.activeElement).toBe(trigger)
  })

  it('closes the mobile sidebar drawer when tapping the link for the page already open', async () => {
    setPhoneViewport()
    const user = userEvent.setup()
    const router = renderPhonePanel('/orders')
    await screen.findByRole('heading', { name: 'سفارش‌ها' })

    const trigger = sidebarTrigger()
    await user.click(trigger)
    const drawer = await screen.findByRole('dialog', { name: 'منوی کناری' })

    await user.click(within(drawer).getByRole('link', { name: 'سفارش‌ها' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(router.state.location.pathname).toBe('/orders')
    expect(document.activeElement).toBe(trigger)
  })

  it('keeps the mobile sidebar drawer open on modified clicks (new tab)', async () => {
    setPhoneViewport()
    const user = userEvent.setup()
    const router = renderPhonePanel('/orders')
    await screen.findByRole('heading', { name: 'سفارش‌ها' })

    await user.click(sidebarTrigger())
    const drawer = await screen.findByRole('dialog', { name: 'منوی کناری' })
    const link = within(drawer).getByRole('link', { name: 'گزارش‌ها' })

    for (const init of [
      { ctrlKey: true },
      { metaKey: true },
      { shiftKey: true },
      { altKey: true },
      { button: 1 },
    ]) {
      fireEvent.click(link, init)
      expect(screen.getByRole('dialog', { name: 'منوی کناری' })).toBeTruthy()
    }
    expect(router.state.location.pathname).toBe('/orders')
  })

  it('closes the mobile sidebar drawer when a menu link is activated with the keyboard', async () => {
    setPhoneViewport()
    const user = userEvent.setup()
    const router = renderPhonePanel('/orders')
    await screen.findByRole('heading', { name: 'سفارش‌ها' })

    const trigger = sidebarTrigger()
    trigger.focus()
    await user.keyboard('{Enter}')
    const drawer = await screen.findByRole('dialog', { name: 'منوی کناری' })

    const link = within(drawer).getByRole('link', { name: 'گزارش‌ها' })
    link.focus()
    await user.keyboard('{Enter}')

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(router.state.location.pathname).toBe('/reports')
    expect(document.activeElement).toBe(trigger)
  })

  it('keeps non-link controls open and closes when following nested menu routes', async () => {
    setPhoneViewport()
    const user = userEvent.setup()
    const router = renderPhonePanel('/orders', {
      brand: <button type="button">گروه</button>,
    })
    await screen.findByRole('heading', { name: 'سفارش‌ها' })

    await user.click(sidebarTrigger())
    const drawer = await screen.findByRole('dialog', { name: 'منوی کناری' })

    // Non-link controls inside the sidebar (e.g. group toggles) must not close the drawer.
    await user.click(within(drawer).getByRole('button', { name: 'گروه' }))
    expect(screen.getByRole('dialog', { name: 'منوی کناری' })).toBeTruthy()

    await user.click(
      within(drawer).getByRole('link', { name: 'درخواست‌های مرخصی' }),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(router.state.location.pathname).toBe('/leaves/requests')
  })

  it('leaves a collapsed desktop sidebar collapsed when following a menu link', async () => {
    document.cookie = 'sidebar_state=; path=/; max-age=0'
    onTestFinished(() => {
      document.cookie = 'sidebar_state=; path=/; max-age=0'
    })
    const user = userEvent.setup()
    const router = renderPhonePanel('/orders')
    await screen.findByRole('heading', { name: 'سفارش‌ها' })

    const wrapper = () =>
      document.querySelector('[data-slot="sidebar"][data-state]')
    expect(wrapper()?.getAttribute('data-state')).toBe('expanded')

    press({ key: 'b', code: 'KeyB', ctrlKey: true })
    await waitFor(() =>
      expect(wrapper()?.getAttribute('data-state')).toBe('collapsed'),
    )

    await user.click(screen.getByRole('link', { name: 'گزارش‌ها' }))
    await screen.findByRole('heading', { name: 'گزارش‌ها' })
    expect(router.state.location.pathname).toBe('/reports')
    expect(wrapper()?.getAttribute('data-state')).toBe('collapsed')
  })

  it('closes the mobile sidebar drawer and keeps focus on a connected element when opened with Mod+B', async () => {
    setPhoneViewport()
    const user = userEvent.setup()
    const router = renderPhonePanel('/orders')
    await screen.findByRole('heading', { name: 'سفارش‌ها' })

    press({ key: 'b', code: 'KeyB', ctrlKey: true })
    const drawer = await screen.findByRole('dialog', { name: 'منوی کناری' })

    await user.click(within(drawer).getByRole('link', { name: 'گزارش‌ها' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(router.state.location.pathname).toBe('/reports')
    expect(document.activeElement?.isConnected).toBe(true)
    expect(document.activeElement?.closest('[role="dialog"]')).toBeNull()
  })
})

describe('MainLayout sidebar below 1024px', () => {
  const sidebarState = async (width: number, cookie?: string) => {
    const { matchMedia } = window
    document.cookie = cookie
      ? `sidebar_state=${cookie}; path=/`
      : 'sidebar_state=; path=/; max-age=0'
    onTestFinished(() => {
      window.matchMedia = matchMedia
      document.cookie = 'sidebar_state=; path=/; max-age=0'
    })
    window.matchMedia = (query: string) =>
      ({
        matches: width <= Number(/max-width: (\d+)px/.exec(query)?.[1] ?? 0),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
      }) as unknown as MediaQueryList
    renderApp('/orders')
    await screen.findByRole('heading', { name: 'سفارش‌ها' })
    return () =>
      document
        .querySelector('[data-slot="sidebar"][data-state]')
        ?.getAttribute('data-state')
  }

  it('starts closed, and opens on the first toggle', async () => {
    const state = await sidebarState(820)
    expect(state()).toBe('collapsed')
    press({ key: 'b', code: 'KeyB', ctrlKey: true })
    await waitFor(() => expect(state()).toBe('expanded'))
  })

  it('starts open from 1024px', async () => {
    expect((await sidebarState(1024))()).toBe('expanded')
  })

  it('keeps what the user chose before', async () => {
    expect((await sidebarState(820, 'true'))()).toBe('expanded')
  })
})

describe('MainLayout menu groups', () => {
  const renderGroupedPanel = (
    initialPath = '/orders',
    allowed: string[] = [
      'dashboard.read',
      'orders.read',
      'customers.read',
      'products.read',
    ],
    bottomNavigation?: { maxItems?: number },
  ) => {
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
        <MainLayout brand="پنل" bottomNavigation={bottomNavigation ?? true} />
      ),
    })
    const page = (
      path: string,
      title: string,
      order: number,
      permission: string,
      group?: string,
    ) =>
      createRoute({
        getParentRoute: () => app,
        path,
        staticData: { title, permission, menu: { order, group } },
        component: () => <PageLayout>{title}</PageLayout>,
      })
    const router = createRouter({
      routeTree: root.addChildren([
        app.addChildren([
          page('dashboard', 'داشبورد', 1, 'dashboard.read'),
          page('orders', 'سفارش‌ها', 10, 'orders.read', 'فروش'),
          page('products', 'محصولات', 15, 'products.read', 'کاتالوگ'),
          page('customers', 'مشتری‌ها', 20, 'customers.read', 'فروش'),
          page('settings', 'تنظیمات', 30, 'settings.read', 'سیستم'),
        ]),
      ]),
      history: createMemoryHistory({ initialEntries: [initialPath] }),
      context: {
        queryClient: new QueryClient(),
        auth: {
          isAuthenticated: () => true,
          can: (p) => allowed.includes(p),
          loginPath: '/login',
        },
      },
    })
    render(<RouterProvider router={router} />)
    return router
  }

  it('leaves a flat menu unchanged with no group headings', async () => {
    renderApp('/orders')
    await screen.findByRole('heading', { name: 'سفارش‌ها' })
    expect(
      document.querySelectorAll('[data-slot="sidebar-group"]'),
    ).toHaveLength(1)
    expect(
      document.querySelectorAll('[data-slot="sidebar-group-label"]'),
    ).toHaveLength(0)
  })

  it('groups sidebar items by staticData.menu.group and hides groups with no permitted routes', async () => {
    renderGroupedPanel()
    await screen.findByRole('heading', { name: 'سفارش‌ها' })
    const labels = [
      ...document.querySelectorAll('[data-slot="sidebar-group-label"]'),
    ].map((el) => el.textContent)
    // Repeated group names merge in order of first appearance; denied group 'سیستم' is omitted.
    expect(labels).toEqual(['فروش', 'کاتالوگ'])
    const groups = [
      ...document.querySelectorAll('[data-slot="sidebar-group"]'),
    ].map((group) => ({
      label:
        group.querySelector('[data-slot="sidebar-group-label"]')?.textContent ??
        null,
      items: [
        ...group.querySelectorAll('[data-slot="sidebar-menu-button"]'),
      ].map((btn) => btn.textContent),
    }))
    expect(groups).toEqual([
      { label: null, items: ['داشبورد'] },
      { label: 'فروش', items: ['سفارش‌ها', 'مشتری‌ها'] },
      { label: 'کاتالوگ', items: ['محصولات'] },
    ])
  })

  it('shows group headings inside the mobile More drawer', async () => {
    const width = window.innerWidth
    const { matchMedia } = window
    onTestFinished(() => {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        value: width,
      })
      window.matchMedia = matchMedia
    })
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: 390,
    })
    window.matchMedia = (query: string) =>
      ({
        matches: /\(max-width:\s*767px\)/.test(query),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
      }) as unknown as MediaQueryList

    const user = userEvent.setup()
    renderGroupedPanel('/orders', undefined, { maxItems: 2 })
    await screen.findByRole('heading', { name: 'سفارش‌ها' })

    await user.click(screen.getByRole('button', { name: 'بیشتر' }))
    const drawer = await screen.findByRole('dialog', { name: 'منوی اصلی' })
    const headings = within(drawer)
      .getAllByRole('heading', { level: 3 })
      .map((h) => h.textContent)
    expect(headings).toEqual(['فروش', 'کاتالوگ'])
    expect(within(drawer).getByRole('link', { name: 'مشتری‌ها' })).toBeTruthy()
  })
})
