import { CommandGroup, CommandItem } from '@bonyad/ui/command'
import { useHotkey } from '@tanstack/react-hotkeys'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { renderApp } from '../../test/renderApp'
import { CommandPalette } from './CommandPalette'

const press = (init: KeyboardEventInit) =>
  fireEvent.keyDown(document.activeElement ?? document.body, init)

function Export({ onExport }: { onExport: () => void }) {
  useHotkey('Mod+E', onExport, { meta: { name: 'خروجی اکسل' } })
  return null
}

describe('CommandPalette', () => {
  // jsdom has no ResizeObserver or scrollIntoView; Command uses both.
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  Element.prototype.scrollIntoView ??= () => {}

  it('opens on Mod+K with the pages and the page’s named shortcuts, and runs one', async () => {
    const onExport = vi.fn<() => void>()
    const quick = vi.fn<() => void>()
    const router = renderApp('/orders', ['orders.read'], {
      toolbar: (
        <>
          <Export onExport={onExport} />
          <CommandPalette>
            {(run) => (
              <CommandGroup heading="سفارش">
                <CommandItem onSelect={() => run(quick)}>ثبت سریع</CommandItem>
              </CommandGroup>
            )}
          </CommandPalette>
        </>
      ),
    })
    await screen.findByRole('heading', { name: 'سفارش‌ها' })
    expect(
      screen
        .getByRole('button', { name: 'جستجو یا فرمان' })
        .getAttribute('aria-keyshortcuts'),
    ).toBe('Control+K')

    press({ key: 'k', code: 'KeyK', ctrlKey: true })
    const dialog = await screen.findByRole('dialog')
    const list = dialog.querySelector('[role="listbox"]')
    expect(list?.className).toContain('max-h-96')
    expect(list?.className).toContain('scroll-fade-y')
    // Built-in commands render an icon slot so labels align cleanly with the theme switch.
    expect(
      screen
        .getByRole('option', { name: /میانبرهای صفحه‌کلید/ })
        .querySelector('svg'),
    ).toBeTruthy()
    const options = () =>
      screen.getAllByRole('option').map((option) => option.textContent)
    expect(options()).toEqual(
      expect.arrayContaining([
        'سفارش‌هاGO',
        'خروجی اکسلCtrlE',
        'میانبرهای صفحه‌کلید?',
        'ثبت سریع',
      ]),
    )
    // The page's shortcuts pause while the palette is open.
    press({ key: 'e', code: 'KeyE', ctrlKey: true })
    expect(onExport).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('option', { name: /خروجی اکسل/ }))
    await waitFor(() => expect(onExport).toHaveBeenCalledTimes(1))
    await waitFor(() => expect(dialog.isConnected).toBe(false))

    press({ key: 'k', code: 'KeyK', ctrlKey: true })
    fireEvent.click(await screen.findByRole('option', { name: 'ثبت سریع' }))
    await waitFor(() => expect(quick).toHaveBeenCalledTimes(1))

    press({ key: 'k', code: 'KeyK', ctrlKey: true })
    fireEvent.click(await screen.findByRole('option', { name: /سفارش‌ها/ }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(router.state.location.pathname).toBe('/orders')
  })
})
