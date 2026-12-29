import type { QueryClient } from '@tanstack/react-query'

import {
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { isRedirect } from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { describe, expect, expectTypeOf, it } from 'vitest'

import type { RavandRouterContext } from '../types'
import {
  AccessDeniedError,
  guard,
  type GuardArgs,
  type GuardBeforeLoadArgs,
} from './guard'

function setup({
  loggedIn = true,
  perms = ['orders.read'],
  url = '/',
  basepath = undefined as string | undefined,
  loginPath = '/login',
} = {}) {
  const root = createRootRouteWithContext<RavandRouterContext>()({
    errorComponent: ({ error }) => (
      <p>{error instanceof AccessDeniedError ? 'دسترسی ندارید' : 'خطا'}</p>
    ),
  })
  const login = createRoute({
    getParentRoute: () => root,
    path: '/login',
    component: () => <p>ورود</p>,
  })
  // The protected layout carries the only guard; pages only declare staticData.
  const app = createRoute({
    getParentRoute: () => root,
    id: 'app',
    beforeLoad: guard(),
    component: Outlet,
  })
  const orders = createRoute({
    getParentRoute: () => app,
    path: '/orders',
    staticData: { title: 'سفارش‌ها', permission: 'orders.read' },
    component: () => <p>صفحه سفارش‌ها</p>,
  })
  const reports = createRoute({
    getParentRoute: () => app,
    path: '/reports',
    staticData: { title: 'گزارش‌ها', permission: 'reports.read' },
    component: () => <p>گزارش</p>,
  })
  const reportDetail = createRoute({
    getParentRoute: () => reports,
    path: '$id',
    component: () => <p>جزئیات گزارش</p>,
  })
  const history = createMemoryHistory({ initialEntries: [url] })
  const router = createRouter({
    routeTree: root.addChildren([
      login,
      app.addChildren([orders, reports.addChildren([reportDetail])]),
    ]),
    history,
    basepath,
    context: {
      queryClient: {} as QueryClient,
      auth: {
        isAuthenticated: () => loggedIn,
        can: (p) => perms.includes(p),
        loginPath,
      },
    },
  })
  render(<RouterProvider router={router} />)
  return { history, router }
}

const signedOut: RavandRouterContext = {
  queryClient: {} as QueryClient,
  auth: { isAuthenticated: () => false, can: () => true, loginPath: '/login' },
}

/** Calls a guard with everything TanStack passes `beforeLoad` (GuardArgs, matches included). */
const check = (args: GuardArgs, options?: Parameters<typeof guard>[0]) =>
  guard(options)(args)

/** Calls the guard directly and returns what it throws. */
function thrownBy(run: () => void) {
  try {
    run()
  } catch (error) {
    return error
  }
  return undefined
}

describe('guard', () => {
  it('redirects signed-out users to login with ?redirect=', async () => {
    const { history } = setup({ loggedIn: false, url: '/orders' })
    expect(await screen.findByText('ورود')).toBeTruthy()
    expect(history.location.search).toBe('?redirect=%2Forders')
  })

  it('lets permitted users in', async () => {
    setup({ url: '/orders' })
    expect(await screen.findByText('صفحه سفارش‌ها')).toBeTruthy()
  })

  it('denies a page whose staticData.permission the user lacks', async () => {
    setup({ url: '/reports' })
    expect(await screen.findByText('دسترسی ندارید')).toBeTruthy()
  })

  it('needs every permission of a list', () => {
    const args = (permission: string[]): GuardArgs => ({
      context: {
        queryClient: {} as QueryClient,
        auth: {
          isAuthenticated: () => true,
          can: (p) => ['a', 'b'].includes(p),
          loginPath: '/login',
        },
      },
      location: { href: '/', pathname: '/', searchStr: '', hash: '' },
      matches: [{ staticData: { permission } }],
    })
    expect(thrownBy(() => check(args(['a', 'b'])))).toBeUndefined()
    expect(thrownBy(() => check(args(['a', 'c'])))).toBeInstanceOf(
      AccessDeniedError,
    )
  })

  it('denies child pages of a forbidden route too', async () => {
    setup({ url: '/reports/7' })
    expect(await screen.findByText('دسترسی ندارید')).toBeTruthy()
  })

  it('puts the path, search and hash in ?redirect=', async () => {
    const { history } = setup({ loggedIn: false, url: '/orders?page=2#top' })
    expect(await screen.findByText('ورود')).toBeTruthy()
    expect(new URLSearchParams(history.location.search).get('redirect')).toBe(
      '/orders?page=2#top',
    )
  })

  it('keeps the router basepath out of ?redirect= and in the login URL', async () => {
    const { history, router } = setup({
      loggedIn: false,
      basepath: '/admin',
      url: '/admin/orders?page=2',
    })
    expect(await screen.findByText('ورود')).toBeTruthy()
    expect(history.location.pathname).toBe('/admin/login')
    expect(router.state.location.pathname).toBe('/login')
    expect(new URLSearchParams(history.location.search).get('redirect')).toBe(
      '/orders?page=2',
    )
  })

  it('waits for `ready` before it asks who is signed in', async () => {
    let session = false
    let restore = () => {}
    const restored = new Promise<void>((resolve) => {
      restore = () => {
        session = true
        resolve()
      }
    })
    const args = {
      context: {
        queryClient: {} as QueryClient,
        auth: {
          isAuthenticated: () => session,
          can: () => true,
          loginPath: '/login',
        },
      },
      location: {
        href: '/orders',
        pathname: '/orders',
        searchStr: '',
        hash: '',
      },
      matches: [],
    }
    // Without it, a reload signs the user out.
    let refused: unknown
    try {
      guard()(args)
    } catch (error) {
      refused = error
    }
    expect(isRedirect(refused)).toBe(true)
    const check = guard({ ready: () => restored })(args)
    restore()
    await expect(check).resolves.toBeUndefined()

    session = false
    const signedOut = await guard({ ready: async () => {} })(args).catch(
      (error: unknown) => error,
    )
    expect(isRedirect(signedOut)).toBe(true)
    await expect(
      guard({ ready: () => Promise.reject(new Error('offline')) })(args),
    ).rejects.toThrow('offline')
  })

  it('strips a basepath given to guard() when the location still has it', () => {
    const error = thrownBy(() =>
      check(
        {
          context: signedOut,
          location: {
            href: '/admin/orders?page=2#top',
            pathname: '/admin/orders',
            searchStr: '?page=2',
            hash: 'top',
          },
          matches: [],
        },
        { basepath: '/admin/' },
      ),
    )
    expect(isRedirect(error)).toBe(true)
    expect((error as { options: { search: unknown } }).options.search).toEqual({
      redirect: '/orders?page=2#top',
    })
  })

  it('strips the basepath only on a segment boundary', () => {
    const at = (pathname: string) =>
      (
        thrownBy(() =>
          check(
            {
              context: signedOut,
              location: { href: pathname, pathname, searchStr: '', hash: '' },
              matches: [],
            },
            { basepath: '/admin' },
          ),
        ) as { options: { search: { redirect: string } } }
      ).options.search.redirect
    expect(at('/admin')).toBe('/')
    expect(at('/administrators')).toBe('/administrators')
  })

  it('writes the URL by hand for an external login page', () => {
    const error = thrownBy(() =>
      check({
        context: {
          ...signedOut,
          auth: {
            ...signedOut.auth,
            loginPath: 'https://sso.example.com/login',
          },
        },
        location: {
          href: '/orders?page=2',
          pathname: '/orders',
          searchStr: '?page=2',
          hash: '',
        },
        matches: [],
      }),
    )
    expect((error as { options: { href: string } }).options.href).toBe(
      'https://sso.example.com/login?redirect=%2Forders%3Fpage%3D2',
    )
  })

  it("throws AccessDeniedError from the matches' staticData", () => {
    const allowed = { ...signedOut.auth, isAuthenticated: () => true }
    const run = (can: boolean) => () =>
      check({
        context: { ...signedOut, auth: { ...allowed, can: () => can } },
        location: { href: '/r', pathname: '/r', searchStr: '', hash: '' },
        matches: [{}, { staticData: { permission: 'reports.read' } }],
      })
    expect(run(false)).toThrow(AccessDeniedError)
    expect(run(true)).not.toThrow()
  })
})

describe('GuardArgs', () => {
  it('matches what TanStack Router passes to beforeLoad', () => {
    const { router } = setup({ url: '/orders' })
    // The router's own location and matches fit GuardArgs.
    const args = {
      context: router.options.context,
      location: router.state.location,
      matches: router.state.matches,
    }
    expectTypeOf(args).toExtend<GuardArgs>()
    expectTypeOf<GuardArgs>().toExtend<GuardBeforeLoadArgs>()
    expectTypeOf<GuardArgs['location']>().toHaveProperty('searchStr')
    expectTypeOf(guard()).parameter(0).toEqualTypeOf<GuardBeforeLoadArgs>()
  })
})
