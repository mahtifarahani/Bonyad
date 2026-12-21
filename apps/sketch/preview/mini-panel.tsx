// The back-office frame every demo renders in: a real Ravand panel (TanStack Router + Query,
// RavandProvider, guard, MainLayout), shaped like apps/demo. Demos add their pages as routes under
// `panelRoute`, with `staticData` (title, icon, menu, tab, permission) driving menu, tabs and titles.
import type { RavandAuth, RavandRouterContext } from '@bonyad/ravand/router'
import type { AnyRoute, ErrorComponentProps } from '@tanstack/react-router'

import { createQueryClient, RavandProvider } from '@bonyad/ravand/app'
import { MainLayout, MainLayoutError } from '@bonyad/ravand/layouts'
import {
  ErrorPage,
  guard,
  NotFoundPage,
  PendingPage,
} from '@bonyad/ravand/router'
import { Empty, EmptyHeader, EmptyTitle } from '@bonyad/ui/empty'
import { QueryClientProvider } from '@tanstack/react-query'
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  Navigate,
  Outlet,
  redirect,
  RouterProvider,
  useRouter,
} from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'

// The check reads runtime errors from data-sketch-error nodes; a route error is caught by the
// router's error pages, so they carry that marker under Ravand's own UI.
function SketchErrorMarker({ error }: { error: unknown }) {
  const text =
    error instanceof Error
      ? [error.message, ...(error.stack?.split('\n').slice(1, 6) ?? [])].join(
          '\n',
        )
      : String(error)
  return (
    <pre data-sketch-error dir="ltr" className="sr-only">
      {text}
    </pre>
  )
}

function PageError(props: ErrorComponentProps) {
  return (
    <>
      <ErrorPage {...props} />
      <SketchErrorMarker error={props.error} />
    </>
  )
}

const brand = <strong className="px-2 py-1 text-lg">پیش‌نمایش</strong>

export const rootRoute = createRootRouteWithContext<RavandRouterContext>()({
  component: () => (
    <RavandProvider>
      <Outlet />
    </RavandProvider>
  ),
})

/** The protected layout: parent of every demo page (`getParentRoute: () => panelRoute`). */
export const panelRoute = createRoute({
  getParentRoute: () => rootRoute,
  // The same id as apps/demo's protected layout, so pages read their route with getRouteApi('/(app)/…').
  id: '(app)',
  beforeLoad: guard(),
  component: () => <MainLayout brand={brand} />,
  errorComponent: (props) => (
    <>
      <MainLayoutError {...props} brand={brand} />
      <SketchErrorMarker error={props.error} />
    </>
  ),
})

export interface MiniPanelProps {
  /** The demo's routes, each created with `getParentRoute: () => panelRoute`. */
  routes: AnyRoute[]
  /** Where `/` goes when no route claims it, e.g. '/orders'. */
  start?: string
  /** Permissions the demo user holds; leave it out to grant every permission. */
  granted?: string[]
}

const keyOf = (basepath: string) => `sketch:preview-location:${basepath}`

function savedLocation(key: string) {
  try {
    return sessionStorage.getItem(key)
  } catch {
    return null
  }
}

function NoPages() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>هنوز صفحه‌ای ساخته نشده است</EmptyTitle>
      </EmptyHeader>
    </Empty>
  )
}

// The revision removed the page the person was on (also when Vite reloads it there): go home,
// which is the start page, instead of showing "not found".
function RestoredNotFound() {
  const { basepath } = useRouter()
  return savedLocation(keyOf(basepath)) ===
    location.pathname + location.search + location.hash ? (
    <Navigate to="/" replace />
  ) : (
    <NotFoundPage />
  )
}

const normalise = (path: string) =>
  path.length > 1 ? path.replace(/\/+$/, '') : path

export function MiniPanel({ routes, start = '/', granted }: MiniPanelProps) {
  const basepath = `/demo/${/^\/demo\/([^/]+)/.exec(location.pathname)?.[1] ?? ''}`
  const locationKey = keyOf(basepath)
  // Set once the router has rendered a page (or its error) inside MainLayout.
  const [ready, setReady] = useState(false)

  const queryClient = useMemo(() => createQueryClient(), [])
  const auth = useMemo((): RavandAuth => {
    const allowed = granted ? new Set(granted) : null
    return {
      isAuthenticated: () => true,
      can: (permission) => !allowed || allowed.has(permission),
      loginPath: basepath,
    }
  }, [granted, basepath])
  const routeTree = useMemo(() => {
    const claimsRoot = routes.some(
      (route) =>
        normalise((route.options as { path?: string }).path ?? '') === '/',
    )
    const home = createRoute({
      getParentRoute: () => panelRoute,
      path: '/',
      ...(start !== '/'
        ? {
            beforeLoad: () => {
              throw redirect({ to: start, replace: true })
            },
          }
        : { component: NoPages }),
    })
    return rootRoute.addChildren([
      panelRoute.addChildren(claimsRoot ? routes : [...routes, home]),
    ])
  }, [routes, start])

  // One router for the panel's life. A hot update of the demo brings new route objects under the
  // same rootRoute/panelRoute: swap the tree in place (as TanStack's own HMR does), since a second
  // router over those shared routes renders nothing.
  const [router] = useState(() => {
    // A revision reload remounts the page at the demo's base URL; return to where the person was.
    const last = savedLocation(locationKey)
    if (
      normalise(location.pathname) === basepath &&
      last?.startsWith(`${basepath}/`)
    )
      history.replaceState(null, '', last)
    return createRouter({
      routeTree,
      basepath,
      context: { queryClient, auth },
      defaultPreloadStaleTime: 0,
      defaultPendingComponent: PendingPage,
      defaultErrorComponent: PageError,
      defaultNotFoundComponent: RestoredNotFound,
    })
  })
  useEffect(() => {
    if (router.routeTree === routeTree && router.options.context?.auth === auth)
      return
    router.update({
      ...router.options,
      routeTree,
      context: { queryClient, auth },
    })
    void router.invalidate()
  }, [router, routeTree, auth, queryClient])

  useEffect(() => {
    // The check sweeps these: every route that renders a page. A `$param` route is reached
    // through a link its list renders. (The effect above has swapped in `routeTree`.)
    if (router.routeTree !== routeTree) return
    const leaves = Object.values(router.routesById)
      .filter((route) => !route.children?.length && route.id !== '__root__')
      .map((route) => normalise(route.fullPath))
      .filter((path) => path && path !== '/')
    Object.assign(window, { __sketchRoutes: [...new Set(leaves)] })
    const stop = router.subscribe('onRendered', () => {
      setReady(true)
      try {
        sessionStorage.setItem(
          locationKey,
          location.pathname + location.search + location.hash,
        )
      } catch {}
    })
    return stop
  }, [router, routeTree, locationKey])

  return (
    <div
      data-mini-panel
      data-sketch-panel-ready={ready ? '1' : undefined}
      className="relative min-h-[480px] transform-gpu"
    >
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </div>
  )
}
