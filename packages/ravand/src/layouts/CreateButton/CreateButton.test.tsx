import { QueryClient } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Link,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { useHotkey } from '@tanstack/react-hotkeys'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { type ReactNode, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { RavandProvider } from '../../app'
import { createModal, FormDialog, showModal } from '../../dialog'
import type { RavandRouterContext } from '../../router'
import { CreateButton } from './CreateButton'

function setup(page: () => ReactNode, granted: string[] = []) {
  const root = createRootRouteWithContext<RavandRouterContext>()({
    component: () => (
      <RavandProvider theme={false}>
        <Outlet />
      </RavandProvider>
    ),
  })
  const router = createRouter({
    routeTree: root.addChildren([
      createRoute({
        getParentRoute: () => root,
        path: '/orders',
        component: page,
      }),
      createRoute({
        getParentRoute: () => root,
        path: '/orders/new',
        component: () => <p>Form</p>,
      }),
    ]),
    history: createMemoryHistory({ initialEntries: ['/orders'] }),
    context: {
      queryClient: new QueryClient(),
      auth: {
        isAuthenticated: () => true,
        can: (permission) => granted.includes(permission),
        loginPath: '/login',
      },
    },
  })
  render(<RouterProvider router={router} />)
  return router
}

const button = (name: string) => screen.findByRole('button', { name })
const isDisabled = (name: string) =>
  screen.getByRole<HTMLButtonElement>('button', { name }).disabled
const keycap = (element: HTMLElement) => within(element).queryByText('C')

describe('CreateButton', () => {
  it('opens its link on C, and shows the key', async () => {
    const router = setup(() => (
      <CreateButton render={<Link to="/orders/new" />}>New order</CreateButton>
    ))
    const link = await screen.findByText('New order')
    expect(link.closest('a')?.getAttribute('href')).toBe('/orders/new')
    expect(link.closest('a')?.getAttribute('aria-keyshortcuts')).toBe('C')
    screen.getByText('C')
    await userEvent.keyboard('c')
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/orders/new'),
    )
  })

  it('runs onClick on C and on a press, and is in the shortcuts dialog', async () => {
    const onClick = vi.fn<() => void>()
    setup(() => <CreateButton onClick={onClick}>New order</CreateButton>)
    await userEvent.click(await button('New order'))
    await userEvent.keyboard('c')
    expect(onClick).toHaveBeenCalledTimes(2)
    await userEvent.keyboard('?')
    const help = await screen.findByRole('dialog')
    within(help).getByText('New order')
  })

  it('renders nothing and leaves C alone without the permission', async () => {
    const onClick = vi.fn<() => void>()
    setup(() => (
      <>
        <p>List</p>
        <CreateButton onClick={onClick} permission="orders.write">
          New order
        </CreateButton>
      </>
    ))
    await screen.findByText('List')
    expect(screen.queryByText('New order')).toBeNull()
    await userEvent.keyboard('c')
    expect(onClick).not.toHaveBeenCalled()
  })

  it('renders with the permission', async () => {
    setup(
      () => <CreateButton permission="orders.write">New order</CreateButton>,
      ['orders.write'],
    )
    expect(await button('New order')).toBeTruthy()
  })

  it('rests while typing, while disabled and behind a dialog', async () => {
    const onClick = vi.fn<() => void>()
    const Dialog = createModal(() => (
      <FormDialog title="Create">
        <p>Body</p>
      </FormDialog>
    ))
    setup(function Page() {
      const [disabled, setDisabled] = useState(false)
      return (
        <>
          <input aria-label="Search" />
          <button onClick={() => setDisabled(!disabled)}>Toggle</button>
          <CreateButton onClick={onClick} disabled={disabled}>
            New order
          </CreateButton>
        </>
      )
    })
    await userEvent.type(await screen.findByLabelText('Search'), 'c')
    expect(onClick).not.toHaveBeenCalled()

    await userEvent.click(await button('Toggle'))
    expect(isDisabled('New order')).toBe(true)
    await userEvent.keyboard('c')
    expect(onClick).not.toHaveBeenCalled()

    await userEvent.click(await button('Toggle'))
    expect(isDisabled('New order')).toBe(false)
    void showModal(Dialog)
    await screen.findByRole('dialog')
    await userEvent.keyboard('c')
    expect(onClick).not.toHaveBeenCalled()
  })

  it('gives C to the first of two, and to the other once the first is gone', async () => {
    const first = vi.fn<() => void>()
    const second = vi.fn<() => void>()
    setup(function Page() {
      const [both, setBoth] = useState(true)
      return (
        <>
          <button onClick={() => setBoth(false)}>Remove</button>
          {both && <CreateButton onClick={first}>New order</CreateButton>}
          <CreateButton onClick={second}>Quick order</CreateButton>
        </>
      )
    })
    expect(keycap(await button('New order'))).not.toBeNull()
    expect(keycap(await button('Quick order'))).toBeNull()
    await userEvent.keyboard('c')
    expect(first).toHaveBeenCalledTimes(1)
    expect(second).not.toHaveBeenCalled()

    await userEvent.click(await button('Remove'))
    expect(keycap(await button('Quick order'))).not.toBeNull()
    await userEvent.keyboard('c')
    expect(second).toHaveBeenCalledTimes(1)
  })

  it("leaves C to the app's own shortcut on the page", async () => {
    const onClick = vi.fn<() => void>()
    const close = vi.fn<() => void>()
    setup(function Page() {
      useHotkey('C', close, { meta: { name: 'Close the ticket' } })
      return <CreateButton onClick={onClick}>New order</CreateButton>
    })
    expect(keycap(await button('New order'))).toBeNull()
    await userEvent.keyboard('c')
    expect(close).toHaveBeenCalledTimes(1)
    expect(onClick).not.toHaveBeenCalled()
  })
})
