import { CommandGroup, CommandItem } from '@bonyad/ui/command'
import { QueryClient } from '@tanstack/react-query'
import { useHotkey } from '@tanstack/react-hotkeys'
import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { RavandProvider } from '../../app'
import type { RavandRouterContext } from '../../router'
import { renderApp } from '../../test/renderApp'
import { MainLayout } from '../MainLayout/MainLayout'
import { PageLayout } from '../PageLayout/PageLayout'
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

  it('groups menu pages by staticData.menu.group and matches searches by group name', async () => {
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
      component: () => <MainLayout brand="پنل" toolbar={<CommandPalette />} />,
    })
    const page = (path: string, title: string, order: number, group?: string) =>
      createRoute({
        getParentRoute: () => app,
        path,
        staticData: { title, menu: { order, group } },
        component: () => <PageLayout>{title}</PageLayout>,
      })
    const router = createRouter({
      routeTree: root.addChildren([
        app.addChildren([
          page('dashboard', 'داشبورد', 1),
          page('orders', 'سفارش‌ها', 10, 'فروش'),
          page('products', 'محصولات', 20, 'کاتالوگ'),
        ]),
      ]),
      history: createMemoryHistory({ initialEntries: ['/orders'] }),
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
    await screen.findByRole('heading', { name: 'سفارش‌ها' })

    press({ key: 'k', code: 'KeyK', ctrlKey: true })
    const dialog = await screen.findByRole('dialog')
    const headings = [...dialog.querySelectorAll('[cmdk-group-heading]')].map(
      (el) => el.textContent,
    )
    expect(headings).toEqual(['صفحه‌ها', 'فروش', 'کاتالوگ', 'فرمان‌ها'])

    // Searching by group name matches its pages.
    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'کاتالوگ' },
    })
    await waitFor(() => {
      const visible = screen
        .getAllByRole('option')
        .map((option) => option.textContent)
      expect(visible).toEqual(['محصولات'])
    })
  })
})
