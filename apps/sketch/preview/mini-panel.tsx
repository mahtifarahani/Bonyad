// The back-office frame every demo renders in: a real Ravand panel (TanStack Router + Query,
// RavandProvider, guard, MainLayout with the command palette, the theme toggle and the mobile
// bottom navigation), shaped like apps/demo. Demos add their pages as routes under `panelRoute`,
// with `staticData` (title, icon, menu, tab, permission, hotkey) driving the menu, the bottom bar,
// the palette, tabs, titles and route shortcuts.
import type { RavandStrings } from '@bonyad/ravand/app'
import type { RavandAuth, RavandRouterContext } from '@bonyad/ravand/router'
import type { UiStrings } from '@bonyad/ui/lib/ui-strings'
import type { AnyRoute, ErrorComponentProps } from '@tanstack/react-router'

import {
  createQueryClient,
  RavandProvider,
  ThemeToggle,
} from '@bonyad/ravand/app'
import {
  CommandPalette,
  MainLayout,
  MainLayoutError,
} from '@bonyad/ravand/layouts'
import {
  ErrorPage,
  guard,
  NotFoundPage,
  PendingPage,
} from '@bonyad/ravand/router'
import { Empty, EmptyHeader, EmptyTitle } from '@bonyad/ui/empty'
import { localeDirection } from '@bonyad/ui/lib/locale'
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
import {
  createContext,
  use,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import * as z from 'zod'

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

// The panel's locale, direction and strings, provided by MiniPanel around its router.
interface PanelLocaleConfig {
  locale: string
  dir: 'rtl' | 'ltr'
  currency?: string
  strings?: Partial<RavandStrings>
  uiStrings?: Partial<UiStrings>
}

const PanelLocale = createContext<PanelLocaleConfig>({
  locale: 'fa-IR',
  dir: 'rtl',
})

function resolvePanelLocale(locale: string): string {
  if (locale === 'fa') return 'fa-IR'
  if (locale === 'en') return 'en-US'
  return locale
}

function isPersian(locale: string): boolean {
  return new Intl.Locale(locale).language === 'fa'
}

function Brand() {
  const { locale } = use(PanelLocale)
  return (
    <strong className="px-2 py-1 text-lg">
      {isPersian(locale) ? 'پیش‌نمایش' : 'Preview'}
    </strong>
  )
}
const brand = <Brand />

// apps/demo's header, without its language and role switchers: the palette lists the demo's
// pages and named shortcuts by itself.
const toolbar = (
  <div className="flex min-w-0 flex-1 items-center justify-end gap-1 sm:justify-between sm:gap-2">
    <CommandPalette />
    <ThemeToggle size="icon-sm" className="size-9 max-md:size-10" />
  </div>
)

function PanelRoot() {
  const { locale, dir, currency, strings, uiStrings } = use(PanelLocale)
  return (
    <RavandProvider
      locale={locale}
      dir={dir}
      currency={currency}
      strings={strings}
      uiStrings={uiStrings}
    >
      <Outlet />
    </RavandProvider>
  )
}

export const rootRoute = createRootRouteWithContext<RavandRouterContext>()({
  component: PanelRoot,
})

/** The protected layout: parent of every demo page (`getParentRoute: () => panelRoute`). */
export const panelRoute = createRoute({
  getParentRoute: () => rootRoute,
  // The same id as apps/demo's protected layout, so pages read their route with getRouteApi('/(app)/…').
  id: '(app)',
  beforeLoad: guard(),
  component: () => (
    <MainLayout brand={brand} toolbar={toolbar} bottomNavigation />
  ),
  errorComponent: (props) => (
    <>
      <MainLayoutError
        {...props}
        brand={brand}
        toolbar={toolbar}
        bottomNavigation
      />
      <SketchErrorMarker error={props.error} />
    </>
  ),
})

export interface MiniPanelProps {
  /** The demo's routes, each created with `getParentRoute: () => panelRoute`. */
  routes: AnyRoute[]
  /** Where `/` goes when no route claims it, e.g. '/orders'; by default the first menu page. */
  start?: string
  /** Permissions the demo user holds; leave it out to grant every permission. */
  granted?: string[]
  /** The panel's BCP 47 locale (`'fa-IR'`, `'en-US'`, `'de-DE'`, `'ar-EG'`; `'fa'` and `'en'` also work). Default: `'fa'` (`'fa-IR'`). */
  locale?: string
  /** Reading direction override; defaults to `localeDirection(locale)`. */
  dir?: 'rtl' | 'ltr'
  /** ISO 4217 currency for money cells and inputs (e.g. `'EUR'`, `'USD'`). In Persian the default is toman. */
  currency?: string
  /** Ravand's texts in the panel's language (Persian and English are built in). */
  strings?: Partial<RavandStrings>
  /** `@bonyad/ui` component texts in the panel's language. */
  uiStrings?: Partial<UiStrings>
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
  const { locale } = use(PanelLocale)
  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>
          {isPersian(locale)
            ? 'هنوز صفحه‌ای ساخته نشده است'
            : 'No page built yet'}
        </EmptyTitle>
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

/** The first page of the menu (else the first page), so a demo never opens on an empty screen. */
function firstPage(routes: AnyRoute[]): string {
  const pages = routes.flatMap((route) => {
    const { path, staticData } = route.options as {
      path?: string
      staticData?: { menu?: { order?: number } }
    }
    if (!path || path.includes('$')) return []
    const order = staticData?.menu ? (staticData.menu.order ?? 0) : Infinity
    return [{ path: `/${path.replace(/^\//, '')}`, order }]
  })
  const [first] = pages.toSorted((a, b) =>
    a.order === b.order ? 0 : a.order - b.order,
  )
  return first?.path ?? '/'
}

export function MiniPanel({
  routes,
  start: startPath = '/',
  granted,
  locale = 'fa',
  dir,
  currency,
  strings,
  uiStrings,
}: MiniPanelProps) {
  const resolvedLocale = resolvePanelLocale(locale)
  const resolvedDir = dir ?? localeDirection(resolvedLocale)
  const panelLocaleValue = useMemo<PanelLocaleConfig>(
    () => ({
      locale: resolvedLocale,
      dir: resolvedDir,
      currency,
      strings,
      uiStrings,
    }),
    [resolvedLocale, resolvedDir, currency, strings, uiStrings],
  )
  useLayoutEffect(() => {
    document.documentElement.lang = resolvedLocale
    document.documentElement.dir = resolvedDir
    // zod names a few locales with their region (zhCN, ptBR), the rest by language (de).
    const { language, region } = new Intl.Locale(resolvedLocale).maximize()
    const zodLocales: Record<string, (() => z.core.$ZodConfig) | undefined> =
      z.locales
    const zodLocale =
      zodLocales[`${language}${region}`] ?? zodLocales[language] ?? z.locales.en
    z.config(zodLocale())
  }, [resolvedLocale, resolvedDir])
  const start = startPath === '/' ? firstPage(routes) : startPath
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

  // One router for the panel's life; a hot update of the demo swaps its routes in place (below).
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
      scrollRestoration: true,
      scrollToTopSelectors: ['[data-slot="main-content"]'],
    })
  })
  // A hot update of files/routes.tsx brings new route objects under the same rootRoute, so the
  // router cannot see that its tree changed: rebuild its routes, as TanStack's own HMR does.
  const applied = useRef({ routes, auth })
  useEffect(() => {
    if (applied.current.routes === routes && applied.current.auth === auth)
      return
    applied.current = { routes, auth }
    router.update({ ...router.options, context: { queryClient, auth } })
    router.setRoutes(router.buildRouteTree())
    void router.invalidate()
  }, [router, routes, auth, queryClient])

  useEffect(() => {
    // The check sweeps these: every route that renders a page. A `$param` route is reached
    // through a link its list renders. (The effect above has swapped in `routes`.)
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
  }, [router, routes, locationKey])

  return (
    <div
      data-mini-panel
      data-sketch-panel-ready={ready ? '1' : undefined}
      className="relative min-h-[480px] transform-gpu"
    >
      <PanelLocale value={panelLocaleValue}>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </PanelLocale>
    </div>
  )
}
