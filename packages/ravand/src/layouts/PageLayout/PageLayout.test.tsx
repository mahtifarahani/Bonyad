import {
  type AnyRoute,
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Link,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { cleanup, render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'

import { RavandProvider } from '../../app'
import type { RavandAuth } from '../../router'
import { renderApp } from '../../test/renderApp'
import { renderPage } from '../../test/renderPage'
import {
  clearRememberedLists,
  useRememberList,
} from '../RecordPager/listMemory'
import { TabLayout } from '../TabLayout/TabLayout'
import { PageLayout } from './PageLayout'

/** Nested routes, outermost first; each has a path, a title (or none) and maybe a page. */
type Level = [path: string, title?: string, component?: () => ReactNode]

async function renderTrail(url: string, levels: Level[]) {
  const root = createRootRouteWithContext<{ auth: RavandAuth }>()({
    component: () => (
      <RavandProvider locale="en-US" theme={false}>
        <Outlet />
      </RavandProvider>
    ),
  })
  const routes: AnyRoute[] = levels.map(([path, title, component], index) =>
    createRoute({
      getParentRoute: () => (index ? routes[index - 1] : root),
      path,
      staticData: title ? { title } : {},
      component,
    }),
  )
  routes.reduceRight((child, parent) => parent.addChildren([child]))
  const router = createRouter({
    routeTree: root.addChildren([routes[0]]),
    history: createMemoryHistory({ initialEntries: [url] }),
    context: {
      auth: {
        isAuthenticated: () => true,
        can: () => true,
        loginPath: '/login',
      },
    },
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('heading', { level: 1 })
  return {
    back: document
      .querySelector('[data-slot="page-back-link"]')
      ?.getAttribute('href'),
    bar: document.querySelector('[data-slot="page-top-bar"]'),
  }
}

describe('PageLayout', () => {
  it('shows the route title, and no breadcrumb on a top-level page', async () => {
    renderApp('/orders')
    expect(await screen.findByRole('heading', { name: 'سفارش‌ها' })).toBeTruthy()
    expect(screen.queryByRole('navigation', { name: 'مسیر صفحه' })).toBeNull()
    expect(document.title).toBe('سفارش‌ها')
  })

  it('shows the breadcrumb trail of a nested page, the last one not a link', async () => {
    renderApp('/orders/7/items')
    const trail = await screen.findByRole('navigation', { name: 'مسیر صفحه' })
    expect(
      within(trail).getByRole('link', { name: 'سفارش‌ها' }).getAttribute('href'),
    ).toBe('/orders')
    expect(
      within(trail).getByRole('link', { name: 'سفارش' }).getAttribute('href'),
    ).toBe('/orders/7')
    // shadcn's BreadcrumbPage: a span with role=link, aria-current=page and no href.
    const current = within(trail).getByText('اقلام')
    expect(current.getAttribute('aria-current')).toBe('page')
    expect(current.hasAttribute('href')).toBe(false)
  })

  it("shows the route's staticData.description under the title", async () => {
    // The index route has no staticData: like the title, the description is its layout's.
    renderApp('/orders')
    await screen.findByRole('heading', { name: 'سفارش‌ها' })
    expect(screen.getByText('همهٔ سفارش‌های فروشگاه')).toBeTruthy()
  })

  it("never shows a child route's description on its parent's page", async () => {
    // /orders/7/items: TabLayout renders the page; `اقلام` is a tab, not the page.
    renderApp('/orders/7/items')
    await screen.findByText('محتوای اقلام')
    expect(screen.queryByText('اقلام این سفارش')).toBeNull()
  })

  it('uses the full width by default, and centres a page with little on it, title included', async () => {
    renderApp('/orders')
    const full = (
      await screen.findByRole('heading', { name: 'سفارش‌ها' })
    ).closest('section')
    expect(full?.className).not.toMatch(/max-w-|mx-auto/)

    renderPage({
      component: () => (
        <PageLayout title="حساب" width="narrow">
          فرم
        </PageLayout>
      ),
    })
    const narrow = (
      await screen.findByRole('heading', { name: 'حساب' })
    ).closest('section')
    expect(narrow?.className).toMatch(/mx-auto max-w-4xl/)
  })

  it('fills the height of the screen only when asked', async () => {
    renderPage({
      component: () => (
        <PageLayout title="گفتگو" fill>
          <p>پیام</p>
        </PageLayout>
      ),
    })
    const page = (
      await screen.findByRole('heading', { name: 'گفتگو' })
    ).closest('section')
    expect(page?.className).toMatch(/\bh-full\b/)
    expect(screen.getByText('پیام').parentElement?.dataset.slot).toBe(
      'page-body',
    )
  })

  it('links back to a remembered list with its filters', async () => {
    sessionStorage.clear()
    function List() {
      useRememberList('orders', { status: 'paid', page: 2, open: undefined })
      return (
        <PageLayout>
          <Link to={'/orders/7' as string}>open</Link>
          <Outlet />
        </PageLayout>
      )
    }
    const levels: Level[] = [
      ['orders', 'Orders'],
      ['$id', 'Order', () => <PageLayout>record</PageLayout>],
    ]
    // Opened directly: there is nothing to bring back.
    expect((await renderTrail('/orders/7', levels)).back).toBe('/orders')
    cleanup()
    await renderTrail('/orders', [['orders', 'Orders', List]])
    cleanup()
    expect((await renderTrail('/orders/7', levels)).back).toBe(
      '/orders?status=paid&page=2',
    )
    clearRememberedLists()
    cleanup()
    expect((await renderTrail('/orders/7', levels)).back).toBe('/orders')
  })

  it('collapses a 3-level TabLayout breadcrumb to the parent list on phones', async () => {
    renderApp('/orders/7/items')
    const trail = await screen.findByRole('navigation', { name: 'مسیر صفحه' })
    const backLink = trail.querySelector('[data-slot="page-back-link"]')
    expect(backLink?.getAttribute('href')).toBe('/orders')
    expect(backLink?.textContent).toBe('سفارش‌ها')
    expect(backLink?.className).toContain('max-md:min-h-10')
    // Non-back crumbs hide on phones so the back link and pager stay on one row.
    const items = trail.querySelectorAll('[data-slot="breadcrumb-item"]')
    expect(items[0].className).not.toContain('max-md:hidden')
    expect(items[1].className).toContain('max-md:hidden')
    expect(items[2].className).toContain('max-md:hidden')
  })

  it('is a section of the page when it is inside another one', async () => {
    renderPage({
      component: () => (
        <PageLayout title="علی">
          <PageLayout title="ویرایش">فرم</PageLayout>
        </PageLayout>
      ),
    })
    expect(
      await screen.findByRole('heading', { name: 'علی', level: 1 }),
    ).toBeTruthy()
    expect(
      screen.getByRole('heading', { name: 'ویرایش', level: 2 }),
    ).toBeTruthy()
  })

  describe('the back link on a phone', () => {
    const list = () => <PageLayout>list</PageLayout>
    const record = () => <TabLayout title="A-1" />
    const pager = () => <PageLayout pager={<b>3 of 9</b>}>page</PageLayout>
    const hidesOnPhone = 'max-md:not-has-'

    it.each<[string, string, Level[], string | undefined]>([
      [
        'a list',
        '/orders',
        [
          ['orders', 'Orders'],
          ['/', 'Orders', list],
        ],
        undefined,
      ],
      [
        'an index page with its own title',
        '/orders',
        [
          ['orders', 'Orders'],
          ['/', 'All', list],
        ],
        undefined,
      ],
      [
        'a top-level page with tabs',
        '/settings/team',
        [
          ['settings', 'Settings', () => <TabLayout />],
          ['team', 'Team'],
        ],
        undefined,
      ],
      [
        'a record',
        '/orders/1',
        [
          ['orders', 'Orders'],
          ['$id', 'Order', record],
        ],
        '/orders',
      ],
      [
        'a tab of a record',
        '/orders/1/items',
        [
          ['orders', 'Orders'],
          ['$id', 'Order', record],
          ['items', 'Items'],
        ],
        '/orders',
      ],
      [
        'the index tab of a record',
        '/orders/1',
        [
          ['orders', 'Orders'],
          ['$id', 'Order', record],
          ['/', 'Summary'],
        ],
        '/orders',
      ],
      [
        'a page under a record',
        '/orders/1/edit',
        [
          ['orders', 'Orders'],
          ['$id', 'Order'],
          ['edit', 'Edit', list],
        ],
        '/orders/1',
      ],
      [
        'a record route with no title',
        '/orders/1/items',
        [
          ['orders', 'Orders'],
          ['$id', undefined, record],
          ['items', 'Items'],
        ],
        '/orders',
      ],
      [
        'a page with no title under a record',
        '/orders/1/edit',
        [
          ['orders', 'Orders'],
          ['$id', 'Order'],
          ['edit', undefined, list],
        ],
        '/orders/1',
      ],
      [
        'a path that only starts like its sibling',
        '/orders-old/1',
        [
          ['orders-old', 'Old orders'],
          ['$id', 'Order', record],
        ],
        '/orders-old',
      ],
    ])('of %s', async (_name, url, levels, expected) => {
      const { back, bar } = await renderTrail(url, levels)
      expect(back).toBe(expected)
      // Without a back link the row is hidden too, so it leaves no gap.
      expect(!bar || bar.className.includes(hidesOnPhone)).toBe(!expected)
    })

    it('leaves the row to a pager when there is no trail', async () => {
      const { back, bar } = await renderTrail('/orders', [
        ['orders', 'Orders', pager],
      ])
      expect(back).toBeUndefined()
      expect(bar?.querySelector('[data-slot="page-pager"]')?.textContent).toBe(
        '3 of 9',
      )
      expect(bar?.querySelector('nav')).toBeNull()
    })
  })
})
