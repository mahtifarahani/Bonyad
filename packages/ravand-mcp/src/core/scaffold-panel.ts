// `ravand add panel [--locale <bcp47>]`: minimal single-language starter panel.
import type {
  ScaffoldFile,
  ScaffoldOptions,
  ScaffoldResult,
} from './scaffold.js'

const RTL_SCRIPTS = new Set(
  'Adlm Arab Hebr Mand Nkoo Rohg Samr Syrc Thaa'.split(' '),
)

/** Exported keys of `zod`'s `z.locales` (kept zero-dep in core; verified against `zod` in tests). */
export const ZOD_LOCALES: ReadonlySet<string> = new Set(
  'ar az be bg bn ca ckb cs da de el en eo es fa fi fr frCA gu he hi hr hu hy id is it ja ka kh km kn ko lt mk ms ne nl nn no ota pl ps pt ptBR ro ru sk sl sv ta tg th tk tr ua uk ur uz vi yo zhCN zhTW'.split(
    ' ',
  ),
)

export interface ParsedLocale {
  /** Tag for `<RavandProvider locale="…">` ('fa' → 'fa-IR', 'en' → 'en-US'). */
  providerLocale: string
  /** Tag for `<html lang="…">` ('fa' for 'fa', 'en' for 'en', else baseName e.g. 'de-DE', 'ar-EG'). */
  htmlLang: string
  /** Primary language subtag, lowercase (e.g. 'fa', 'en', 'de', 'ar'). */
  language: string
  /** Writing direction derived from the locale's maximized script. */
  dir: 'rtl' | 'ltr'
  /** Starter copy language: Persian for `fa*`, English for every other language. */
  copy: 'fa' | 'en'
  /** Key of `z.locales` that zod exports for this locale, falling back to `'en'`. */
  zodLocale: string
}

/** Validates a BCP 47 locale tag with `Intl.Locale` and resolves direction, copy and zod locale. */
export function parseLocale(raw: string): ParsedLocale {
  const trimmed = raw.trim()
  let parsed: Intl.Locale
  try {
    if (!trimmed) throw new RangeError('empty')
    parsed = new Intl.Locale(trimmed)
  } catch {
    throw new Error(
      `Invalid locale "${raw}": pass a BCP 47 tag such as fa-IR, en-US, de-DE or ar-EG (short forms fa and en also work).`,
    )
  }
  const maximized = parsed.maximize()
  const language = parsed.language.toLowerCase()
  const dir: 'rtl' | 'ltr' =
    maximized.script && RTL_SCRIPTS.has(maximized.script) ? 'rtl' : 'ltr'
  const canonical = parsed.toString()
  const short = canonical.toLowerCase()
  const providerLocale =
    short === 'fa' ? 'fa-IR' : short === 'en' ? 'en-US' : canonical
  const htmlLang =
    short === 'fa' ? 'fa' : short === 'en' ? 'en' : parsed.baseName
  const zodCandidates = [
    parsed.region ? `${language}${parsed.region}` : undefined,
    maximized.region ? `${language}${maximized.region}` : undefined,
    language,
  ]
  const zodLocale =
    zodCandidates.find((key) => key && ZOD_LOCALES.has(key)) ?? 'en'
  return {
    providerLocale,
    htmlLang,
    language,
    dir,
    copy: language === 'fa' ? 'fa' : 'en',
    zodLocale,
  }
}

const t = (copy: 'fa' | 'en', fa: string, en: string) =>
  copy === 'en' ? en : fa

function viteConfig() {
  return `import { resolve } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    // \`__layout.tsx\` marks a folder's layout route.
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
      routeToken: '__layout',
    }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
    },
  },
})
`
}

function styles() {
  return `@import '@bonyad/ui/styles.css';
@import '@bonyad/ravand/styles.css';
`
}

function mainTsx(zodLocale: string) {
  return `import { StrictMode } from 'react'

import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { createRoot } from 'react-dom/client'
import * as z from 'zod'

import { queryClient, router } from '@/router'
import '@/styles/index.css'

z.config(z.locales.${zodLocale}())

async function start() {
  // Prototype-only MSW mocks: remove this block (and src/mocks/) when the panel talks to a real API.
  if (import.meta.env.DEV) {
    const { startMocks } = await import('@/mocks/browser')
    await startMocks()
  }

  const root = document.getElementById('root')
  if (!root) throw new Error('Root element #root not found')

  createRoot(root).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>,
  )
}

void start()
`
}

function routerTs() {
  return `import { createQueryClient } from '@bonyad/ravand/app'
import { ErrorPage, NotFoundPage, PendingPage } from '@bonyad/ravand/router'
import { createRouter } from '@tanstack/react-router'

import { auth } from '@/modules/Panel/auth'
import { errors } from '@/modules/Panel/errors'
import { routeTree } from '@/routeTree.gen'

export const queryClient = createQueryClient({ errors })

export const router = createRouter({
  routeTree,
  context: { queryClient, auth },
  // Let TanStack Query own freshness instead of the router's preload cache.
  defaultPreloadStaleTime: 0,
  defaultPendingComponent: PendingPage,
  defaultErrorComponent: ErrorPage,
  defaultNotFoundComponent: NotFoundPage,
  // MainLayout scrolls the page inside the shell: open a new page at its top, restore on Back.
  scrollRestoration: true,
  scrollToTopSelectors: ['[data-slot="main-content"]'],
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
`
}

function rootRoute(providerLocale: string) {
  return `import { RavandProvider } from '@bonyad/ravand/app'
import type { RavandRouterContext } from '@bonyad/ravand/router'
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'

import { errors } from '@/modules/Panel/errors'

// RavandProvider sits inside the router, so imperatively opened modals can use router hooks.
export const Route = createRootRouteWithContext<RavandRouterContext>()({
  component: () => (
    <RavandProvider locale="${providerLocale}" errors={errors}>
      <Outlet />
    </RavandProvider>
  ),
})
`
}

function indexRoute() {
  return `import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  beforeLoad: () => {
    throw redirect({ to: '/dashboard' })
  },
})
`
}

function appLayoutRoute(layout: string) {
  return `import { MainLayout, MainLayoutError } from '@bonyad/ravand/layouts'
import { guard } from '@bonyad/ravand/router'
import { createFileRoute } from '@tanstack/react-router'

// The only guard: checks auth and every page's \`staticData.permission\`.
// Its errors (e.g. access denied) render inside the shell, with the menu.
export const Route = createFileRoute('/${layout}')({
  beforeLoad: guard(),
  component: () => <MainLayout />,
  errorComponent: (props) => <MainLayoutError {...props} />,
})
`
}

function dashboardRoute(layout: string, locale: 'fa' | 'en') {
  return `import { IconLayoutDashboard } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { DashboardPage } from '@/modules/Dashboard/Page'

export const Route = createFileRoute('/${layout}/dashboard/')({
  staticData: {
    title: '${t(locale, 'داشبورد', 'Dashboard')}',
    icon: IconLayoutDashboard,
    permission: 'dashboard.read',
    menu: { order: 1 },
  },
  component: DashboardPage,
})
`
}

function dashboardPage(locale: 'fa' | 'en') {
  return `import { PageLayout } from '@bonyad/ravand/layouts'

export function DashboardPage() {
  return (
    <PageLayout>
      <p className="text-sm text-muted-foreground">
        ${t(locale, 'به پنل مدیریت خوش آمدید.', 'Welcome to your admin panel.')}
      </p>
    </PageLayout>
  )
}
`
}

function authTs() {
  return `import type { RavandAuth } from '@bonyad/ravand/router'

/** Every permission the panel knows. Registered below, so typos fail to compile. */
export type Permission = 'dashboard.read'

declare module '@bonyad/ravand/router' {
  interface Register {
    permission: Permission
  }
}

const granted = new Set<Permission>(['dashboard.read'])

/** Router-context auth. Replace with your session and permission check. */
export const auth: RavandAuth = {
  isAuthenticated: () => true,
  can: (permission) => granted.has(permission),
  loginPath: '/login',
}
`
}

function errorsTs(locale: 'fa' | 'en') {
  return `import type { ErrorsAdapter } from '@bonyad/ravand/app'

import { ApiError } from '@/modules/API/client'

/** The only file that knows the backend's error shape. */
export const errors = {
  toMessage: (error) =>
    error instanceof Error
      ? error.message
      : '${t(locale, 'خطایی رخ داد.', 'Something went wrong.')}',
  toFieldErrors: (error) => (error instanceof ApiError ? error.fields : null),
  toStatus: (error) => (error instanceof ApiError ? error.status : undefined),
} satisfies ErrorsAdapter
`
}

function clientTs(locale: 'fa' | 'en') {
  return `/** Thrown for any non-2xx response. \`fields\` comes from 422 bodies: \`{ errors: { field: message } }\`. */
export class ApiError extends Error {
  status: number
  fields: Record<string, string> | null

  constructor(
    message: string,
    status: number,
    fields: Record<string, string> | null,
  ) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

type Query = Record<string, string | number | boolean | undefined>

export const toSearchParams = (query: Query) =>
  new URLSearchParams(
    Object.entries(query).flatMap(([key, value]) =>
      value === undefined ? [] : [[key, String(value)]],
    ),
  )

export async function request<T>(
  path: string,
  { json, headers, ...init }: RequestInit & { json?: unknown } = {},
): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      ...(json !== undefined && { 'content-type': 'application/json' }),
      ...headers,
    },
    ...(json !== undefined && { body: JSON.stringify(json) }),
  })

  if (!res.ok) {
    const body: { message?: string; errors?: Record<string, string> } =
      await res.json().catch(() => ({}))
    throw new ApiError(
      body.message ?? '${t(locale, 'درخواست ناموفق بود.', 'Request failed.')}',
      res.status,
      body.errors ?? null,
    )
  }
  // 204 No Content (deletes) has no body.
  return (res.status === 204 ? undefined : res.json()) as Promise<T>
}
`
}

function mocksBrowser() {
  return `import { setupWorker } from 'msw/browser'
import { HttpNetworkFrame } from 'msw/experimental'

import { handlers } from './handlers'

export const worker = setupWorker(...handlers)

/** Starts the worker. Only a request to \`/api/\` without a handler warns, not a page or a file. */
export const startMocks = () =>
  worker.start({
    onUnhandledFrame: ({ frame, defaults }) => {
      const isApi =
        !(frame instanceof HttpNetworkFrame) ||
        new URL(frame.data.request.url).pathname.startsWith('/api/')
      if (isApi) defaults.warn()
    },
  })
`
}

function mocksHandlersIndex() {
  return `import { RequestHandler } from 'msw'

// Prototype-only MSW mocks: only add handler files here when mocking without a backend.
// Auto-register every handler file in this folder so adding a mock module needs no barrel edit.
// A file may export its data too: only MSW handlers (or lists of them) are registered.
const modules = import.meta.glob<Record<string, unknown>>(
  ['./*.ts', '!./index.ts'],
  { eager: true },
)

export const handlers = Object.values(modules)
  .flatMap((mod) => Object.values(mod).flat())
  .filter((value) => value instanceof RequestHandler)
`
}

function indexHtml(htmlLang: string, dir: 'rtl' | 'ltr', copy: 'fa' | 'en') {
  return `<!doctype html>
<html lang="${htmlLang}" dir="${dir}">
  <head>
    <meta charset="UTF-8" />
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1.0, viewport-fit=cover"
    />
    <title>${t(copy, 'پنل مدیریت', 'Admin panel')}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`
}

/** `types` brings in `import.meta.env` and `.css` imports, so there is no `vite-env.d.ts`. */
function tsconfig() {
  return `{
  "extends": "@bonyad/ui/configs/tsconfig.react.json",
  "include": ["src", "vite.config.ts"],
  "compilerOptions": {
    "types": ["node", "vite/client"],
    "paths": { "@/*": ["./src/*"] }
  }
}
`
}

/** Generates a minimal single-language starter panel that compiles as is. */
export function scaffoldPanel(
  options: Pick<ScaffoldOptions, 'layout' | 'locale'>,
): ScaffoldResult {
  const parsed = parseLocale(options.locale ?? 'en')
  const layout = options.layout ?? '(app)'

  const files: ScaffoldFile[] = [
    {
      path: '../index.html',
      code: indexHtml(parsed.htmlLang, parsed.dir, parsed.copy),
      keepExisting: true,
    },
    { path: '../tsconfig.json', code: tsconfig(), keepExisting: true },
    { path: '../vite.config.ts', code: viteConfig() },
    { path: 'styles/index.css', code: styles() },
    { path: 'main.tsx', code: mainTsx(parsed.zodLocale) },
    { path: 'router.ts', code: routerTs() },
    { path: 'routes/__root.tsx', code: rootRoute(parsed.providerLocale) },
    { path: 'routes/index.tsx', code: indexRoute() },
    { path: `routes/${layout}/__layout.tsx`, code: appLayoutRoute(layout) },
    {
      path: `routes/${layout}/dashboard/index.tsx`,
      code: dashboardRoute(layout, parsed.copy),
    },
    { path: 'modules/Dashboard/Page.tsx', code: dashboardPage(parsed.copy) },
    { path: 'modules/Panel/auth.ts', code: authTs() },
    { path: 'modules/Panel/errors.ts', code: errorsTs(parsed.copy) },
    { path: 'modules/API/client.ts', code: clientTs(parsed.copy) },
    { path: 'mocks/browser.ts', code: mocksBrowser() },
    { path: 'mocks/handlers/index.ts', code: mocksHandlersIndex() },
  ]

  const notes = [
    'Run `pnpm exec msw init public --save` once to generate `public/mockServiceWorker.js` (or remove the MSW block in `src/main.tsx` if you already have a backend). The mocks run only in `vite dev`: for a demo build without a backend (`vite build` + `vite preview`), drop the `import.meta.env.DEV` condition.',
    `If \`index.html\` or \`tsconfig.json\` was there already, it is kept: set \`<html lang="${parsed.htmlLang}" dir="${parsed.dir}">\` and \`<div id="root">\` in the first, and the \`@/*\` path and \`"types": ["node", "vite/client"]\` in the second.`,
    'Install required packages if missing: `@bonyad/ui`, `@bonyad/ravand`, `@tanstack/react-query`, `@tanstack/react-router`, `@tanstack/react-table`, `@tanstack/react-form`, `@tanstack/react-hotkeys`, `@tabler/icons-react`, `sonner`, `tailwind-variants`, `zod`; devDependencies: `@tanstack/router-plugin`, `@tailwindcss/vite`, `@vitejs/plugin-react`, `tailwindcss`, `typescript`, `vite`, `msw`, `@types/node`, `@types/react`, `@types/react-dom`.',
    'Run `vite build` (or the dev server) before `tsc --noEmit` to generate `src/routeTree.gen.ts`, then `ravand check`.',
  ]

  if (parsed.language !== 'fa') {
    notes.push(
      'If this panel displays money (`MoneyCell`, `MoneyInput`, `formatMoney`), pass an ISO 4217 `currency` (e.g. `currency="USD"`) to `<RavandProvider>` in `src/routes/__root.tsx` — without it, non-Persian locales format bare numbers.',
    )
  }

  if (parsed.language !== 'fa' && parsed.language !== 'en') {
    notes.unshift(
      `Built-in texts are Persian and English only, so "${parsed.providerLocale}" starts with English texts (digits, dates and direction follow the locale). Translate Ravand and UI component texts by passing \`strings\` and \`uiStrings\` (and optionally \`currency\`) to \`<RavandProvider>\` in \`src/routes/__root.tsx\`, and translate the generated labels in \`index.html\`, \`src/routes/${layout}/dashboard/index.tsx\`, \`src/modules/Dashboard/Page.tsx\`, \`src/modules/Panel/errors.ts\`, and \`src/modules/API/client.ts\`.`,
    )
  }

  return { files, notes }
}
