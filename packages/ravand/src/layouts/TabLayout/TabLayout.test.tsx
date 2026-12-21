import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderApp } from '../../test/renderApp'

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

  it('shows a tab that needs a permission to a user who has it', async () => {
    renderApp('/orders/7', ['orders.read', 'orders.audit'])
    expect(await screen.findByRole('tab', { name: 'تاریخچه' })).toBeTruthy()
  })
})
