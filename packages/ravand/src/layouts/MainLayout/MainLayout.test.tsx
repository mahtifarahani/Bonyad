import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderApp } from '../../test/renderApp'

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
})
