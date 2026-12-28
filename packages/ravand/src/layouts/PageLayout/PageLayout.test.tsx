import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderApp } from '../../test/renderApp'
import { renderPage } from '../../test/renderPage'
import { PageLayout } from './PageLayout'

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
})
