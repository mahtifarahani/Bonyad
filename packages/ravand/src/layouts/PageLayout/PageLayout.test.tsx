import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderApp } from '../../test/renderApp'

describe('PageLayout', () => {
  it('shows the route title, and no breadcrumb on a top-level page', async () => {
    renderApp('/orders')
    expect(await screen.findByRole('heading', { name: 'سفارش‌ها' })).toBeTruthy()
    expect(screen.queryByRole('navigation', { name: /breadcrumb/i })).toBeNull()
    expect(document.title).toBe('سفارش‌ها')
  })

  it('shows the breadcrumb trail of a nested page, the last one not a link', async () => {
    renderApp('/orders/7/items')
    const trail = await screen.findByRole('navigation', { name: /breadcrumb/i })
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
})
