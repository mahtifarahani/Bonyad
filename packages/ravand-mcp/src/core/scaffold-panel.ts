// `ravand add panel [--title <name>] [--locale <bcp47>]`: minimal single-language starter panel.
import { readFileSync } from 'node:fs'

import { agentsBlock } from './agents-md.js'
import { addPackages, mswInit, type PackageManager } from './package-manager.js'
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

type Routing = 'file' | 'code'

/** A value as a single-quoted string literal. */
const quote = (value: string) =>
  `'${JSON.stringify(value).slice(1, -1).replaceAll('\\"', '"').replaceAll("'", "\\'")}'`

const htmlText = (value: string) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

function viteConfig(routing: Routing) {
  const [routerImport, routerPlugin] =
    routing === 'file'
      ? [
          `import { tanstackRouter } from '@tanstack/router-plugin/vite'\n`,
          `    // \`__layout.tsx\` marks a folder's layout route.
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
      routeToken: '__layout',
    }),
`,
        ]
      : ['', '']
  return `import { resolve } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
${routerImport}import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
${routerPlugin}    react(),
    tailwindcss(),
  ],
  build: {
    // React, the router and the UI kit load together, and every page is already its own chunk. Don't
    // cut node_modules up by size: the parts load in the wrong order and the built page stays blank.
    chunkSizeWarningLimit: 1000,
  },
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

function mainTsx(zodLocale: string, copy: 'fa' | 'en') {
  return `import { StrictMode } from 'react'

import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { createRoot } from 'react-dom/client'
import * as z from 'zod'

import { queryClient, router } from '@/router'
import '@/styles/index.css'

z.config(z.locales.${zodLocale}())

const container = document.getElementById('root')
if (!container) throw new Error('Root element #root not found')
const root = createRoot(container)

async function start() {
  // Prototype-only MSW mocks: remove this block (and src/mocks/) when the panel talks to a real API.
  // A build that must work without a backend keeps them with \`vite build --mode mock\`.
  if (import.meta.env.DEV || import.meta.env.MODE === 'mock') {
    const { startMocks } = await import('@/mocks/browser')
    await startMocks()
  }

  root.render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>,
  )
}

start().catch((error: unknown) => {
  console.error(error)
  // Say what is wrong instead of leaving the page blank.
  root.render(
    <main
      role="alert"
      className="grid min-h-dvh place-content-center gap-2 p-6"
    >
      <h1 className="text-lg font-semibold">${t(copy, 'پنل باز نشد', 'The panel could not start')}</h1>
      <p className="max-w-prose text-sm text-muted-foreground" dir="auto">
        {error instanceof Error ? error.message : String(error)}
      </p>
    </main>,
  )
})
`
}

function routerTs(routing: Routing) {
  const code = routing === 'code'
  return `import { createQueryClient } from '@bonyad/ravand/app'
import { ErrorPage, NotFoundPage, PendingPage } from '@bonyad/ravand/router'
import { createRouter } from '@tanstack/react-router'

import { auth } from '@/modules/Panel/auth'
import { errors } from '@/modules/Panel/errors'
${
  code
    ? `import {
  dashboardRoute,
  indexRoute,
  panelRoute,
  rootRoute,
} from '@/modules/Panel/routes'

const routeTree = rootRoute.addChildren([
  indexRoute,
  // Every feature's routes go here, beside dashboardRoute.
  panelRoute.addChildren([dashboardRoute]),
])`
    : `import { routeTree } from '@/routeTree.gen'`
}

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
  scrollToTopSelectors: ['[data-slot="main-content"]'],${
    code
      ? `
  // The link to a tab page's first tab ends in a slash.
  trailingSlash: 'preserve',`
      : ''
  }
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
`
}

/** `<RavandProvider …>` with the panel's language. */
function provider(parsed: ParsedLocale) {
  const texts = needsStrings(parsed)
    ? ' strings={strings} uiStrings={uiStrings}'
    : ''
  return `<RavandProvider locale="${parsed.providerLocale}"${texts} errors={errors}>`
}

const stringsImport = (parsed: ParsedLocale) =>
  needsStrings(parsed)
    ? `\nimport { strings, uiStrings } from '@/modules/Panel/strings'`
    : ''

function rootRoute(parsed: ParsedLocale) {
  return `import { RavandProvider } from '@bonyad/ravand/app'
import type { RavandRouterContext } from '@bonyad/ravand/router'
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'

import { errors } from '@/modules/Panel/errors'${stringsImport(parsed)}

// RavandProvider sits inside the router, so imperatively opened modals can use router hooks.
export const Route = createRootRouteWithContext<RavandRouterContext>()({
  component: () => (
    ${provider(parsed)}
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

import { PanelBrand } from '@/modules/Panel/components/PanelBrand'
import { PanelToolbar } from '@/modules/Panel/components/PanelToolbar'

// The only guard: checks auth and every page's \`staticData.permission\`.
// Its errors (e.g. access denied) render inside the shell, with the menu.
export const Route = createFileRoute('/${layout}')({
  beforeLoad: guard(),
  component: () => (
    <MainLayout
      brand={<PanelBrand />}
      toolbar={<PanelToolbar />}
      bottomNavigation
    />
  ),
  errorComponent: (props) => (
    <MainLayoutError
      {...props}
      brand={<PanelBrand />}
      toolbar={<PanelToolbar />}
      bottomNavigation
    />
  ),
})
`
}

const dashboardData = (copy: 'fa' | 'en') => `staticData: {
    title: '${t(copy, 'داشبورد', 'Dashboard')}',
    icon: IconLayoutDashboard,
    permission: 'dashboard.read',
    menu: { order: 1${copy === 'en' ? ", shortTitle: 'Home'" : ''} },
    hotkey: ['G', 'D'],
  }`

function dashboardRoute(layout: string, copy: 'fa' | 'en') {
  return `import { IconLayoutDashboard } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { DashboardPage } from '@/modules/Dashboard/Page'

export const Route = createFileRoute('/${layout}/dashboard/')({
  ${dashboardData(copy)},
  component: DashboardPage,
})
`
}

/** Code routing: the root, the shell and the first page in one file, which every feature's routes import. */
function panelRoutes(parsed: ParsedLocale, layout: string) {
  return `import { RavandProvider } from '@bonyad/ravand/app'
import { MainLayout, MainLayoutError } from '@bonyad/ravand/layouts'
import { guard, type RavandRouterContext } from '@bonyad/ravand/router'
import { IconLayoutDashboard } from '@tabler/icons-react'
import {
  createRootRouteWithContext,
  createRoute,
  lazyRouteComponent,
  Outlet,
  redirect,
} from '@tanstack/react-router'

import { PanelBrand } from './components/PanelBrand'
import { PanelToolbar } from './components/PanelToolbar'
import { errors } from './errors'${stringsImport(parsed).replace('@/modules/Panel', '.')}

// RavandProvider sits inside the router, so imperatively opened modals can use router hooks.
export const rootRoute = createRootRouteWithContext<RavandRouterContext>()({
  component: () => (
    ${provider(parsed)}
      <Outlet />
    </RavandProvider>
  ),
})

export const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/dashboard' })
  },
})

// The only guard: checks auth and every page's \`staticData.permission\`.
// Its errors (e.g. access denied) render inside the shell, with the menu.
export const panelRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: '${layout}',
  beforeLoad: guard(),
  component: () => (
    <MainLayout
      brand={<PanelBrand />}
      toolbar={<PanelToolbar />}
      bottomNavigation
    />
  ),
  errorComponent: (props) => (
    <MainLayoutError
      {...props}
      brand={<PanelBrand />}
      toolbar={<PanelToolbar />}
      bottomNavigation
    />
  ),
})

export const dashboardRoute = createRoute({
  getParentRoute: () => panelRoute,
  path: 'dashboard',
  ${dashboardData(parsed.copy)},
  component: lazyRouteComponent(
    () => import('@/modules/Dashboard/Page'),
    'DashboardPage',
  ),
})
`
}

function panelBrand(title: string) {
  return `import { IconLayoutDashboard } from '@tabler/icons-react'

/** The panel's logo and name: at the top of the sidebar, and in the header on a phone. */
export function PanelBrand() {
  return (
    <div className="flex items-center gap-2.5 px-2 py-1.5 in-data-[slot=main-header-brand]:p-0">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <IconLayoutDashboard aria-hidden className="size-5" />
      </span>
      <span className="truncate text-sm font-semibold">{${quote(title)}}</span>
    </div>
  )
}
`
}

function panelToolbar() {
  return `import { CommandPalette } from '@bonyad/ravand/layouts'

import { UserMenu } from '../UserMenu'

/** The header: search and commands (Mod+K), then the user's menu. */
export function PanelToolbar() {
  return (
    <div className="flex min-w-0 flex-1 items-center justify-end gap-2 md:justify-between">
      <CommandPalette />
      <UserMenu />
    </div>
  )
}
`
}

function userMenu(copy: 'fa' | 'en') {
  return `import { useTheme } from '@bonyad/ravand/app'
import { Avatar, AvatarFallback } from '@bonyad/ui/avatar'
import { Button } from '@bonyad/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import { IconUser } from '@tabler/icons-react'

import { currentUser } from '../../auth'

/** Who is signed in, and light or dark. Add "Profile" and "Sign out" here when the panel has them. */
export function UserMenu() {
  const { theme = 'system', setTheme } = useTheme()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="rounded-full"
            aria-label="${t(copy, 'حساب کاربری', 'Account')}"
          />
        }
      >
        <Avatar>
          <AvatarFallback>
            <IconUser aria-hidden />
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col gap-0.5">
            <span className="truncate font-semibold text-foreground">
              {currentUser.name}
            </span>
            <span className="truncate text-xs font-normal text-muted-foreground">
              {currentUser.email}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>${t(copy, 'پوسته', 'Theme')}</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
            <DropdownMenuRadioItem value="light">${t(copy, 'روشن', 'Light')}</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="dark">${t(copy, 'تیره', 'Dark')}</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="system">${t(copy, 'مانند دستگاه', 'Same as device')}</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
`
}

/** A language whose texts don't come with the packages: the panel has them in `strings.ts`. */
const needsStrings = ({ language }: ParsedLocale) =>
  language !== 'fa' && language !== 'en'

/** Every text of Ravand and the ui components in English, to be translated in place. */
function stringsTs({ providerLocale }: ParsedLocale) {
  // Written by scripts/strings.mjs from the packages' sources.
  const { ravand, ui }: { ravand: string; ui: string[] } = JSON.parse(
    readFileSync(new URL('../../data/strings.json', import.meta.url), 'utf8'),
  )
  const name = new Intl.DisplayNames('en', { type: 'language' }).of(
    providerLocale,
  )
  return `import { createRavandStrings, type RavandStrings } from '@bonyad/ravand/app'
import type { UiStrings } from '@bonyad/ui/lib/ui-strings'

// Translate the values below into ${name}: the packages have Persian and English only. Keep the keys,
// and every \${…} and {…}. A missing key is a type error.

const { formatNumber } = createRavandStrings('${providerLocale}')

/** Ravand's own texts: tables, forms, dialogs, pages, shortcuts. */
export const strings: Omit<
  RavandStrings,
  'formatNumber' | 'formatMoney' | 'formatDate'
> = {
  ${ravand}
}

/** The texts inside the @bonyad/ui components. The key is the English text. */
export const uiStrings: UiStrings = {
${ui.map((key) => `  ${/^\w+$/.test(key) ? key : quote(key)}: ${quote(key)},`).join('\n')}
}
`
}

function dashboardPage(locale: 'fa' | 'en') {
  return `import { PageLayout } from '@bonyad/ravand/layouts'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { toISODate } from '@bonyad/ui/lib/locale'

import { DailyChart, type DailyValue } from './components/DailyChart'
import { StatCard } from './components/StatCard'
import { StatusCard, type StatusCount } from './components/StatusCard'

// Made-up numbers: read them from the API with useQuery. Every number on the page is counted from
// the same rows, so the cards, the chart and the statuses never contradict each other.
const days: DailyValue[] = [
  9, 14, 11, 16, 12, 19, 13, 12, 18, 9, 22, 17, 25, 14,
].map((value, i) => ({
  date: toISODate(new Date(Date.now() - (13 - i) * 86_400_000)),
  value,
}))
const week = days.slice(-7)
const sum = (rows: DailyValue[]) =>
  rows.reduce((total, row) => total + row.value, 0)
const total = sum(week)
const previous = sum(days.slice(0, 7))
const late = 8
const open = 31

// The colours are those of the badges in the lists: take them from the feature's constants.ts.
const statuses: StatusCount[] = [
  { label: '${t(locale, 'انجام‌شده', 'Done')}', count: total - open - late, color: 'success' },
  { label: '${t(locale, 'در جریان', 'In progress')}', count: open, color: 'info' },
  { label: '${t(locale, 'دیرکرده', 'Late')}', count: late, color: 'destructive' },
]

export function DashboardPage() {
  return (
    <PageLayout>
      {/* One gap between everything: rows and columns. */}
      <div className="flex flex-col gap-4">
        {/* At 1024px the sidebar leaves ~768px of content width: use sm:grid-cols-2 xl:grid-cols-4 for 4 KPI cards (xl:grid-cols-3 for 3). */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard label="${t(locale, 'کل هفته', 'This week')}" value={total} previous={previous} />
          <StatCard label="${t(locale, 'در جریان', 'In progress')}" value={open} previous={27} />
          <StatCard label="${t(locale, 'دیرکرده', 'Late')}" value={late} previous={11} lowerIsBetter />
        </div>
        <div className="grid gap-4 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle>${t(locale, 'هفت روز گذشته', 'Last seven days')}</CardTitle>
              <CardDescription>${t(locale, 'نمونه، با عددهای ساختگی', 'A sample, with made-up numbers')}</CardDescription>
            </CardHeader>
            <CardContent>
              <DailyChart rows={week} label="${t(locale, 'تعداد', 'Count')}" />
            </CardContent>
          </Card>
          <StatusCard title="${t(locale, 'وضعیت این هفته', 'This week by status')}" rows={statuses} />
        </div>
      </div>
    </PageLayout>
  )
}
`
}

/** A number and its change, counted here: a hand-written "+12%" ends up contradicting the number. */
function statCard(locale: 'fa' | 'en') {
  return `import { Badge } from '@bonyad/ui/badge'
import { Card, CardContent } from '@bonyad/ui/card'
import { useLocale } from '@bonyad/ui/locale'

interface StatCardProps {
  label: string
  value: number
  /** The same number one period earlier: the change is counted from it. */
  previous?: number
  /** Less is better (late, cancelled): a rise is then red. */
  lowerIsBetter?: boolean
  /** For money, formatMoney. @default formatNumber */
  format?: (value: number) => string
}

/** One number, and under it how it changed. The change has its own line, so it never wraps. */
export function StatCard({
  label,
  value,
  previous,
  lowerIsBetter,
  format,
}: StatCardProps) {
  const { formatNumber } = useLocale()
  const change = previous === undefined ? undefined : value - previous
  // A percent of a small number says nothing (1 to 2 is +100%): show the difference.
  const asPercent = previous !== undefined && previous >= 20
  const good = lowerIsBetter ? (change ?? 0) < 0 : (change ?? 0) > 0
  return (
    <Card size="sm">
      <CardContent className="gap-1">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="text-2xl font-semibold">
          {(format ?? formatNumber)(value)}
        </span>
        {change !== undefined && previous !== undefined && (
          <span className="flex items-center gap-2 text-xs whitespace-nowrap text-muted-foreground">
            <Badge
              variant="secondary"
              color={change === 0 ? 'secondary' : good ? 'success' : 'destructive'}
            >
              <span dir="ltr">
                {asPercent
                  ? formatNumber(change / previous, {
                      style: 'percent',
                      signDisplay: 'exceptZero',
                    })
                  : formatNumber(change, { signDisplay: 'exceptZero' })}
              </span>
            </Badge>
            ${t(locale, 'نسبت به هفتهٔ قبل', 'vs last week')}
          </span>
        )}
      </CardContent>
    </Card>
  )
}
`
}

/** Shares of a whole, readable without a hover: the first choice before a donut. */
function statusCard() {
  return `import { Card, CardContent, CardHeader, CardTitle } from '@bonyad/ui/card'
import { useLocale } from '@bonyad/ui/locale'
import { cn } from 'tailwind-variants'

/** The chart shade of each badge colour: livelier than the badge's text colour on a large area. */
const FILL = {
  success: 'bg-chart-2',
  warning: 'bg-chart-3',
  info: 'bg-chart-1',
  destructive: 'bg-chart-5',
  secondary: 'bg-muted-foreground',
}

export interface StatusCount {
  label: string
  count: number
  /** The colour of the status's badge. */
  color: keyof typeof FILL
}

interface StatusCardProps {
  title: string
  rows: StatusCount[]
}

/**
 * How a total splits by status: one bar, then a row each with its count and percent.
 * If you swap this bar for a donut (\`radialArc\`), stack two \`radialText\` marks in the centre —
 * the bold count (\`dy: -8\`) above a short muted unit label (\`dy: 12\`, \`fill: 'var(--muted-foreground)'\`) —
 * so strings like "25 subscriptions" never overlap the donut ring.
 */
export function StatusCard({ title, rows }: StatusCardProps) {
  const { formatNumber } = useLocale()
  const total = rows.reduce((sum, row) => sum + row.count, 0)
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      {/* The rows share the height of the card beside it, so none of it is blank. */}
      <CardContent className="flex flex-1 flex-col">
        <div aria-hidden className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
          {rows.map(({ label, count, color }) => (
            <span key={label} className={FILL[color]} style={{ flexGrow: count }} />
          ))}
        </div>
        <ul className="flex flex-1 flex-col divide-y divide-border">
          {rows.map(({ label, count, color }) => (
            <li key={label} className="flex flex-1 items-center gap-2 py-2.5">
              <span aria-hidden className={cn('size-2 rounded-full', FILL[color])} />
              {label}
              <span className="ms-auto font-medium">{formatNumber(count)}</span>
              <span className="w-10 text-end text-xs text-muted-foreground">
                {formatNumber(total ? count / total : 0, { style: 'percent' })}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
`
}

/** One working chart, so the next one is copied from it and not drawn with CSS. */
function dailyChart(locale: 'fa' | 'en') {
  return `import { useMemo } from 'react'

import {
  barY,
  Chart,
  ChartTooltipContent,
  defineChart,
  scaleBand,
  scaleLinear,
  tooltip,
} from '@bonyad/ui/chart'
import { useDirection } from '@bonyad/ui/direction'
import { useLocale } from '@bonyad/ui/locale'

export interface DailyValue {
  /** ISO date, one row per day. */
  date: string
  value: number
}

interface DailyChartProps {
  rows: DailyValue[]
  /** What is counted: the chart's name for a screen reader, and the label in its tooltip. */
  label: string
}

/** A bar per day. For money pass the values through formatMoney instead of formatNumber. */
export function DailyChart({ rows, label }: DailyChartProps) {
  const { formatDate, formatNumber } = useLocale()
  const dir = useDirection()
  const definition = useMemo(
    () =>
      defineChart({
        marks: [
          barY(rows, {
            x: 'date',
            y: 'value',
            fill: 'var(--chart-1)',
            radius: { end: 4 },
          }),
        ],
        scales: {
          x: {
            scale: () => scaleBand<string>().padding(0.3),
            axis: {
              line: false,
              ticks: {
                size: 0,
                format: (date) =>
                  formatDate(String(date), { weekday: 'short' }),
              },
            },
          },
          y: {
            scale: scaleLinear,
            nice: true,
            grid: true,
            axis: {
              line: false,
              ticks: {
                size: 0,
                format: (value) => formatNumber(Number(value)),
              },
            },
          },
        },
        focus: 'nearest-x',
        tooltip,
      }),
    [rows, formatDate, formatNumber],
  )

  if (!rows.length)
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        ${t(locale, 'در این بازه چیزی ثبت نشده است.', 'Nothing in this period.')}
      </p>
    )
  return (
    <Chart
      definition={definition}
      ariaLabel={label}
      height={240}
      renderTooltipBody={({ points }) => {
        const row = points[0]?.datum
        if (!row) return null
        return (
          <ChartTooltipContent
            dir={dir}
            title={formatDate(row.date)}
            rows={[
              {
                label,
                value: formatNumber(row.value),
                color: 'var(--chart-1)',
              },
            ]}
          />
        )
      }}
    />
  )
}
`
}

function authTs(copy: 'fa' | 'en') {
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

/** Who the header's menu shows. Read it from the session too. */
export const currentUser = {
  name: '${t(copy, 'مدیر پنل', 'Panel admin')}',
  email: 'admin@example.com',
}
`
}

function errorsTs(locale: 'fa' | 'en') {
  return `import type { ErrorsAdapter } from '@bonyad/ravand/app'

import { ApiError } from '@/modules/API/client'

/** The only file that knows the backend's error shape. */
export const errors = {
  // Only an ApiError's message reaches the user: any other (a lost connection) is the browser's, in
  // English. For your own text throw new ApiError(text, 422, null).
  toMessage: (error) =>
    error instanceof ApiError
      ? error.message
      : '${t(locale, 'خطایی رخ داد. دوباره تلاش کنید.', 'Something went wrong. Try again.')}',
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
  if (res.headers.get('content-type')?.includes('text/html')) {
    // The app's own index.html, or a login page, where JSON should be.
    console.error(
      \`\${init.method ?? 'GET'} \${path} answered with an HTML page, not JSON: no mock handler (src/mocks/handlers) and no backend has this path.\`,
    )
    throw new ApiError('${t(locale, 'درخواست ناموفق بود.', 'Request failed.')}', 502, null)
  }
  // 204 No Content (deletes) has no body.
  return (res.status === 204 ? undefined : res.json()) as Promise<T>
}
`
}

function mocksBrowser(manager: PackageManager | undefined) {
  return `import { setupWorker } from 'msw/browser'
import { HttpNetworkFrame } from 'msw/experimental'

import { handlers } from './handlers'

export const worker = setupWorker(...handlers)

/** Starts the worker. Only a request to \`/api/\` without a handler warns, not a page or a file. */
export async function startMocks() {
  try {
    await worker.start({
      onUnhandledFrame: ({ frame, defaults }) => {
        const isApi =
          !(frame instanceof HttpNetworkFrame) ||
          new URL(frame.data.request.url).pathname.startsWith('/api/')
        if (isApi) defaults.warn()
      },
    })
  } catch (cause) {
    throw new Error(
      'The mock API did not start. If public/mockServiceWorker.js is missing, run: ${mswInit(manager)}. Otherwise this browser window blocks service workers.',
      { cause },
    )
  }
}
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

function indexHtml({ htmlLang, dir }: ParsedLocale, title: string) {
  return `<!doctype html>
<html lang="${htmlLang}" dir="${dir}">
  <head>
    <meta charset="UTF-8" />
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1.0, viewport-fit=cover"
    />
    <title>${htmlText(title)}</title>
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

function packageJson(title: string) {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `${JSON.stringify(
    {
      name: slug || 'admin-panel',
      private: true,
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'vite build && tsc --noEmit',
        preview: 'vite preview',
        'check-types': 'tsc --noEmit',
      },
    },
    null,
    2,
  )}\n`
}

function gitignore() {
  return `node_modules
dist
*.tsbuildinfo
.env
.env.*
!.env.example
.tanstack
.DS_Store
`
}

function pnpmWorkspace() {
  return `allowBuilds:
  esbuild: true
`
}

/** A component's file and its barrel. */
const component = (
  name: string,
  code: string,
  module = 'Panel',
  names = name,
): ScaffoldFile[] => [
  { path: `modules/${module}/components/${name}/${name}.tsx`, code },
  {
    path: `modules/${module}/components/${name}/index.ts`,
    code: `export { ${names} } from './${name}'\n`,
  },
]

/** Generates a minimal single-language starter panel that compiles as is. */
/** What the starter panel imports and builds with. */
export function requiredPackages(routing: Routing) {
  return {
    dependencies: [
      '@bonyad/ui',
      '@bonyad/ravand',
      'react',
      'react-dom',
      '@tanstack/react-query',
      '@tanstack/react-router',
      '@tanstack/react-table',
      '@tanstack/react-form',
      '@tanstack/react-hotkeys',
      '@tabler/icons-react',
      'sonner',
      'tailwind-variants',
      'zod',
    ],
    devDependencies: [
      ...(routing === 'file' ? ['@tanstack/router-plugin'] : []),
      '@tailwindcss/vite',
      '@vitejs/plugin-react',
      'tailwindcss',
      'typescript',
      'vite',
      'msw',
      '@types/node',
      '@types/react',
      '@types/react-dom',
    ],
  }
}

export const packagesNote = (
  { dependencies, devDependencies }: ReturnType<typeof requiredPackages>,
  manager: PackageManager = 'pnpm',
) =>
  `Install the packages package.json lacks: ${[
    dependencies.length && `\`${addPackages(manager, dependencies)}\``,
    devDependencies.length &&
      `\`${addPackages(manager, devDependencies, true)}\``,
  ]
    .filter(Boolean)
    .join(
      ' and ',
    )}. Charts need nothing more. Build the dashboard from \`src/modules/Dashboard/components/\`: StatCard (counts the change itself), StatusCard and DailyChart.`

export function scaffoldPanel(
  options: Pick<
    ScaffoldOptions,
    'layout' | 'locale' | 'title' | 'routing' | 'packageManager'
  >,
): ScaffoldResult {
  const parsed = parseLocale(options.locale ?? 'en')
  const { copy } = parsed
  const layout = options.layout ?? '(app)'
  const routing = options.routing ?? 'file'
  const title = options.title?.trim() || t(copy, 'پنل مدیریت', 'Admin panel')
  const translated = needsStrings(parsed)

  const routes: ScaffoldFile[] =
    routing === 'code'
      ? [
          {
            path: 'modules/Panel/routes.tsx',
            code: panelRoutes(parsed, layout),
          },
        ]
      : [
          { path: 'routes/__root.tsx', code: rootRoute(parsed) },
          { path: 'routes/index.tsx', code: indexRoute() },
          {
            path: `routes/${layout}/__layout.tsx`,
            code: appLayoutRoute(layout),
          },
          {
            path: `routes/${layout}/dashboard/index.tsx`,
            code: dashboardRoute(layout, copy),
          },
        ]

  const files: ScaffoldFile[] = [
    {
      path: '../package.json',
      code: packageJson(title),
      keepExisting: true,
    },
    {
      path: '../.gitignore',
      code: gitignore(),
      keepExisting: true,
    },
    ...((options.packageManager ?? 'pnpm') === 'pnpm'
      ? [
          {
            path: '../pnpm-workspace.yaml',
            code: pnpmWorkspace(),
            keepExisting: true,
          },
        ]
      : []),
    {
      path: '../AGENTS.md',
      code: agentsBlock({
        title,
        locale: parsed,
        routing,
        packageManager: options.packageManager,
      }),
      keepExisting: true,
    },
    {
      path: '../index.html',
      code: indexHtml(parsed, title),
      keepExisting: true,
    },
    { path: '../tsconfig.json', code: tsconfig(), keepExisting: true },
    { path: '../vite.config.ts', code: viteConfig(routing) },
    { path: 'styles/index.css', code: styles() },
    { path: 'main.tsx', code: mainTsx(parsed.zodLocale, copy) },
    { path: 'router.ts', code: routerTs(routing) },
    ...routes,
    { path: 'modules/Dashboard/Page.tsx', code: dashboardPage(copy) },
    ...component(
      'DailyChart',
      dailyChart(copy),
      'Dashboard',
      'DailyChart, type DailyValue',
    ),
    ...component('StatCard', statCard(copy), 'Dashboard'),
    ...component(
      'StatusCard',
      statusCard(),
      'Dashboard',
      'StatusCard, type StatusCount',
    ),
    ...component('PanelBrand', panelBrand(title)),
    ...component('PanelToolbar', panelToolbar()),
    ...component('UserMenu', userMenu(copy)),
    { path: 'modules/Panel/auth.ts', code: authTs(copy) },
    { path: 'modules/Panel/errors.ts', code: errorsTs(copy) },
    ...(translated
      ? [{ path: 'modules/Panel/strings.ts', code: stringsTs(parsed) }]
      : []),
    { path: 'modules/API/client.ts', code: clientTs(copy) },
    { path: 'mocks/browser.ts', code: mocksBrowser(options.packageManager) },
    { path: 'mocks/handlers/index.ts', code: mocksHandlersIndex() },
  ]

  const providerFile =
    routing === 'code'
      ? 'src/modules/Panel/routes.tsx'
      : 'src/routes/__root.tsx'
  const steps: ScaffoldResult['steps'] = {
    mockWorker: `REQUIRED for the mock API: run \`${mswInit(options.packageManager)}\` once. It creates \`public/mockServiceWorker.js\`; without it the page only shows an error.`,
    projectFiles: `\`index.html\` and \`tsconfig.json\` are kept when they were there already: set \`<html lang="${parsed.htmlLang}" dir="${parsed.dir}">\`, \`<title>\` and \`<div id="root">\` in the first, and the \`@/*\` path and \`"types": ["node", "vite/client"]\` in the second.`,
    packages: packagesNote(requiredPackages(routing), options.packageManager),
  }
  const notes = [
    steps.mockWorker!,
    steps.projectFiles!,
    steps.packages!,
    "The mock API runs in `vite dev`; to try a build without a backend, use `vite build --mode mock`, then `vite preview`. Don't edit the condition in `src/main.tsx`. (Have a backend already? Remove the MSW block in `src/main.tsx` and `src/mocks/`.)",
    `The shell shows "${title}" (PanelBrand; pass \`title\` for another name) and a stand-in user (\`currentUser\` in \`src/modules/Panel/auth.ts\`): choose the panel's icon in PanelBrand.`,
    `Add a feature with \`ravand add list form <Feature>\` (or \`ravand_scaffold\` with \`appDir\`): it reads the language and the routing from the panel, and adds the permissions${routing === 'code' ? ', the routes' : ''} and mock data itself.`,
    routing === 'code'
      ? 'Finish with `tsc --noEmit` and `ravand check`.'
      : 'Run `vite build` (or the dev server) before `tsc --noEmit` to generate `src/routeTree.gen.ts`, then `ravand check`.',
  ]

  if (parsed.language !== 'fa') {
    notes.push(
      `If this panel displays money (\`MoneyCell\`, \`MoneyInput\`, \`formatMoney\`), pass an ISO 4217 \`currency\` (e.g. \`currency="USD"\`) to \`<RavandProvider>\` in \`${providerFile}\` — without it, non-Persian locales format bare numbers.`,
    )
  }

  if (translated) {
    notes.unshift(
      `Translate \`src/modules/Panel/strings.ts\`: it has every text of Ravand (\`strings\`) and of the UI components (\`uiStrings\`) in English, already passed to \`<RavandProvider>\`, because the packages come in Persian and English only. The generated labels are English too: the dashboard's title, \`src/modules/Dashboard/Page.tsx\`, \`src/modules/Panel/\` (UserMenu, auth.ts, errors.ts), \`src/modules/API/client.ts\` and \`src/main.tsx\`.`,
    )
  }

  return { files, notes, steps, permissions: [] }
}
