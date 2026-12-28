# @bonyad/ravand

[![npm version](https://img.shields.io/npm/v/@bonyad/ravand?color=0065E8)](https://www.npmjs.com/package/@bonyad/ravand)
[![license](https://img.shields.io/npm/l/@bonyad/ravand)](https://github.com/mahtifarahani/Bonyad)

**A clean, zero-lock-in admin panel layer on TanStack Router, Query, Table, and Form — rendered with `@bonyad/ui` (shadcn/ui).**

[Website](https://bonyad-landing.vercel.app) · [Panel Guide](https://bonyad-landing.vercel.app/docs/panel) · [Lists](https://bonyad-landing.vercel.app/docs/lists) · [Forms](https://bonyad-landing.vercel.app/docs/forms) · [Adoption Guide](https://bonyad-landing.vercel.app/docs/adoption) · [GitHub](https://github.com/mahtifarahani/Bonyad)

---

## Which packages do you need?

`@bonyad/ravand` completes `@bonyad/ui` for building admin panels; **`@bonyad/ui` is required** alongside it. Two packages go into the app, and two are dev tools for whoever writes the code. All four share one version number; keep them on the same one.

| Package                                                                  | What it is                                                                                                                                | Where                                             | When                                            |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------- |
| [`@bonyad/ui`](https://www.npmjs.com/package/@bonyad/ui)                 | The components (shadcn on UI SDK), theme, languages                                                                                       | App dependency                                    | Always: start here                              |
| **`@bonyad/ravand`**                                                     | Completes `@bonyad/ui` for admin panels: routes, tables, forms, layouts, dialogs on TanStack                                              | App dependency, on top of `@bonyad/ui` (required) | When you build a panel                          |
| [`@bonyad/ui-mcp`](https://www.npmjs.com/package/@bonyad/ui-mcp)         | Teaches an AI assistant `@bonyad/ui`, and checks its work (`ui_doctor` / `bonyad-ui doctor`)                                              | Assistant's MCP config, never imported by the app | With `@bonyad/ui`, when you use an AI assistant |
| [`@bonyad/ravand-mcp`](https://www.npmjs.com/package/@bonyad/ravand-mcp) | Teaches an AI assistant `@bonyad/ravand` with tested recipes; also the `ravand` CLI (`ravand add`, `ravand check`), useful without AI too | MCP config; dev dependency for the CLI            | With `@bonyad/ravand`                           |

Two paths:

1. **A site or app:** `@bonyad/ui` + `@bonyad/ui-mcp`
2. **An admin panel:** `@bonyad/ui` + `@bonyad/ravand` + `@bonyad/ui-mcp` + `@bonyad/ravand-mcp`

For an admin panel:

```bash
pnpm add @bonyad/ui @bonyad/ravand @tabler/icons-react \
  @tanstack/react-router @tanstack/react-query @tanstack/react-table @tanstack/react-form \
  @tanstack/react-hotkeys sonner zod
pnpm add -D @bonyad/ravand-mcp @tanstack/router-plugin tailwindcss @tailwindcss/vite
```

If you write code with an AI assistant (Claude Code, Cursor, Codex, …), add **both** MCP servers to its config — `@bonyad/ravand-mcp` does not contain the UI components, your app runs without them, and installing an MCP package does nothing until it is configured:

```bash
# Claude Code (for Cursor, Codex, etc. add both servers to .mcp.json — see @bonyad/ravand-mcp)
claude mcp add bonyad-ui -- pnpm dlx @bonyad/ui-mcp
claude mcp add bonyad-ravand -- pnpm dlx @bonyad/ravand-mcp
```

---

## Why install `@bonyad/ravand`?

Every team starts an admin panel thinking _"it's just a few tables and forms."_ Six months later:

- **Every list page invents its own URL state** — refreshing a filtered table wipes search terms, or pasting a link to a teammate opens page 1 with empty filters.
- **Forms get duplicated** — one version for `/orders/new`, another slightly different version inside a "Quick Create" modal.
- **Navigation and permissions drift apart** — sidebar items, breadcrumbs, document titles, and permission checks live in four different files and fall out of sync.
- **Boilerplate drowns out business logic** — every table repeats loading skeletons, empty states, retry buttons, pagination math, and selection bars; every mutation repeats `try/catch` + toast + query invalidation; every backend error adapter is re-coded per form.
- **Heavy admin frameworks trap you** — black-box CRUD frameworks feel fast on day 1 and fight you on day 60 the moment you need a custom layout, cursor pagination, or a non-standard flow.

`@bonyad/ravand` solves the repetitive 80% of admin panels **without hiding TanStack or locking you into a framework**.

## Why adopt this architecture?

Ravand is built on five principles that keep panels fast to ship and easy to scale across multiple teams (and AI coding assistants):

1. **TanStack's API, never hidden — zero dead ends.**
   Ravand doesn't invent a proprietary abstraction over TanStack. It pre-fills TanStack's own factories (`useAppForm`, `useAppTable`, `createTableHook`, route `staticData`, `validateSearch`) and connects them to `@bonyad/ui`. Every component accepts the raw TanStack object, and there are no global singletons. Drop down to raw TanStack or raw shadcn anywhere without asking permission.

2. **Declare once, drive the whole panel.**
   - **Route `staticData`** declares a screen's `title`, `icon`, `permission`, `menu` position, and `tab` once → `MainLayout` builds the sidebar, `PageLayout` builds breadcrumbs and document titles, `TabLayout` renders permission-aware tabs, and `guard()` protects routes centrally while keeping the sidebar intact on denied screens (`MainLayoutError`).
   - **Zod `tableSearch`** declares a list's filters, sort fields, and pagination once → `useTableSearch` syncs them with the URL (debounced search, reset to page 1 on filter change, clean URLs with defaults stripped), and `DataTableToolbar` renders the filter controls automatically.
   - **One `ErrorsAdapter`** teaches your app your backend's error shape once → forms automatically route field errors to the right inputs and surface general errors in an `Alert` above the form.

3. **Pages, lists, and forms stay strictly decoupled.**
   A form is _only_ a form. Write `<OrderForm />` once and render it inside a dedicated route page **or** inside `<FormDialog>` (a `Dialog` on desktop, a `Drawer` on mobile) — `<FormActions>` automatically docks into the dialog footer.

4. **A predictable folder structure any engineer or AI agent can navigate in seconds.**
   Thin `routes/` files wire metadata and loaders; all business logic lives in recursive `modules/<Feature>/` folders:

   ```text
   src/
   ├── routes/                          # Thin route files: staticData, validateSearch, loader, component
   ├── modules/
   │   ├── API/                         # Shared HTTP client (client.ts)
   │   ├── Panel/                       # App-wide glue: auth.ts (router context), errors.ts (ErrorsAdapter)
   │   └── Orders/                      # Self-contained recursive feature module
   │       ├── Page.tsx                 # Main page (OrdersPage)
   │       ├── api.ts                   # The only file calling HTTP (queryOptions & mutationOptions)
   │       ├── schemas.ts               # Zod tableSearch URL contract + form schema & defaults
   │       ├── constants.ts             # Labels and Badge colours
   │       ├── components/
   │       │   └── OrderForm/
   │       │       ├── OrderForm.tsx
   │       │       └── index.ts         # Required barrel export
   │       └── modules/                 # Recursive sub-modules for child routes
   │           ├── Create/
   │           │   └── Page.tsx         # OrderCreatePage
   │           └── Detail/
   │               ├── Page.tsx         # OrderDetailPage (TabLayout)
   │               ├── components/
   │               │   └── OrderSummary/{OrderSummary.tsx,index.ts}
   │               └── modules/
   │                   └── Edit/
   │                       └── Page.tsx # OrderEditPage
   ├── components/                      # Optional shared components (<Name>/<Name>.tsx + index.ts)
   ├── hooks/                           # Optional shared hooks
   ├── utils/                           # Optional shared utilities
   └── assets/                          # Optional static assets
   ```

5. **Enforceable in CI, scaffoldable in seconds.**
   Pair `@bonyad/ravand` with [`@bonyad/ravand-mcp`](https://www.npmjs.com/package/@bonyad/ravand-mcp) to generate complete, compiling feature modules (`pnpm ravand add list form tabs Customers`) and verify architectural boundaries automatically in CI (`pnpm ravand check`).

---

## By the numbers: faster panels for humans & AI

Measured directly in Bonyad's reference panel (`apps/demo`), CLI scaffolder (`@bonyad/ravand-mcp`), and [Sketch](https://github.com/mahtifarahani/Bonyad/tree/main/apps/sketch):

### Less boilerplate per screen

| Screen or task                                                                                    | Measured with `@bonyad/ravand`                                                     |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Full CRUD scaffold (`ravand add list form dialog tabs`)                                           | **18 compiling files (~430 lines) in < 1 second**                                  |
| Route file (sidebar entry, breadcrumbs, guard, URL schema)                                        | **14–19 lines**                                                                    |
| Cursor-paginated list with URL filters & toolbar                                                  | **41 lines** (`118 lines` for the entire `Logs` module)                            |
| Offset-paginated list with filters, sort, & bulk actions                                          | **69 lines** (`Orders/Page.tsx`)                                                   |
| Create / Edit / Detail tabbed pages                                                               | **16–20 lines** each                                                               |
| Reuse a form in a responsive desktop `Dialog` / mobile `Drawer`                                   | **14 lines** (`FormDialog`)                                                        |
| Full multi-screen Orders CRUD (list, filters, bulk delete, page + modal forms, tabs, permissions) | **693 lines** across 16 files — backed by **5,205 lines** of tested Ravand runtime |

### AI-friendly — even on free & Flash-tier models

Because Ravand exposes TanStack's own APIs in a strict, predictable module structure backed by `@bonyad/ravand-mcp` and `ravand check`, coding agents don't need frontier-tier models to build production-shaped screens. Across **6 recorded Sketch sessions** using **free / low-cost Flash models** (`deepseek-v4.1-flash:free`, `deepseek-v4-flash:free`, `deepseek-v4.1-flash-1017-fast`) from Persian prompts:

- **6 / 6 working Ravand modules** (8–12 files, 245–523 lines each) passed `ravand check` and live Chromium preview verification.
- **1.6 – 4.4 minutes** typical build time per feature (median **~3.6 min**, fastest first green preview in **35 seconds**, follow-up edits in **29–82 seconds**).
- **20 / 20 errors self-healed automatically (100%)** via static checks and preview diagnostics using **5–14 MCP lookups** per feature.
- **One-prompt approval example:** a complete Warehouses CRUD module (URL-filtered list, city filter, pagination, `FormDialog` with Jalali `DatePicker` & Persian `NumberInput`, `ConfirmButton` delete — 11 files, 451 lines) was built and approved in **1 prompt (~4.4 min)** on `deepseek-v4.1-flash:free`.

---

## Seven focused subpaths

Import only the layer you need — dependencies point one way (`form → dialog → app`, `layouts → router → app`, `table → app`, `agent → table, router, app`), with no root barrel:

| Subpath                  | What it provides                                                                                                                                                                                                                                                                                                                                 |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@bonyad/ravand/app`     | `RavandProvider` (any language via `locale`, independent `dir`, `currency`, `strings`/`uiStrings`, light/dark theme, tooltips, modals, sonner toasts, TanStack Hotkeys + the `?` shortcuts dialog), `ThemeToggle`, `useRavandStrings`, `createRavandStrings`, `createQueryClient`, `ErrorsAdapter`, `ravandHotkeys`, `HotkeyKbd`, `useShortcuts` |
| `@bonyad/ravand/router`  | Typed route `staticData` (`title`, `icon`, `permission`, `menu`, `tab`, `hotkey`), `guard()`, `useCan`, `useMenu`, `useRouteHotkeys`, default pending / error / not-found pages                                                                                                                                                                  |
| `@bonyad/ravand/table`   | `useAppTable`, `tableSearch` / `useTableSearch` (URL filters, sort, offset & cursor paging), shadcn `DataTable*` parts, locale-aware cells, `selectColumn`                                                                                                                                                                                       |
| `@bonyad/ravand/form`    | `useAppForm` with the bound `@bonyad/ui` fields (`field.Input`, `field.DatePicker`, …), each also exported (`InputField`, …) for lighter hooks, `Form`, `FormActions`, `useLeaveGuard`                                                                                                                                                           |
| `@bonyad/ravand/layouts` | `MainLayout` (sidebar from route metadata), `MainLayoutError` (keeps sidebar on 403), `PageLayout` (breadcrumbs + title + actions), `CreateButton` (a list's "new" button with the `C` key), `TabLayout`, `CommandPalette` (`Mod+K`)                                                                                                             |
| `@bonyad/ravand/dialog`  | Imperative modals (`createModal`, `showModal`, `useModal`), `showConfirm`, `ConfirmButton`, responsive `FormDialog`, `ModalHotkeysScope`                                                                                                                                                                                                         |
| `@bonyad/ravand/agent`   | `createPanelAgent`: the tools your own AI assistant needs to read and fill in the page a person is on. Saving stays with the person                                                                                                                                                                                                              |

---

## Install

`@bonyad/ravand` requires **React 19.2+**, `@bonyad/ui` and the TanStack peer dependencies. It is for client-rendered apps on TanStack Router (Vite). Supported browsers and what a version number promises: [Versioning](https://github.com/mahtifarahani/Bonyad/blob/main/docs/versioning.md).

```bash
pnpm add @bonyad/ui @bonyad/ravand @tabler/icons-react \
  @tanstack/react-router @tanstack/react-query @tanstack/react-table @tanstack/react-form \
  @tanstack/react-hotkeys sonner zod
pnpm add -D @bonyad/ravand-mcp @tanstack/router-plugin tailwindcss @tailwindcss/vite
```

`@bonyad/ravand-mcp` as a devDependency gives you the `ravand` CLI (`ravand add`, `ravand check`), useful with or without AI. With an AI assistant, add both `@bonyad/ui-mcp` and `@bonyad/ravand-mcp` to its MCP config (see [Which packages do you need?](#which-packages-do-you-need)).

## Setup

### 1. Import styles

```css
/* src/index.css */
@import '@bonyad/ui/styles.css';
@import '@bonyad/ravand/styles.css';
```

### 2. Wire QueryClient, Router, and `RavandProvider`

```tsx
// main.tsx
import { createQueryClient } from '@bonyad/ravand/app'
import { ErrorPage, NotFoundPage, PendingPage } from '@bonyad/ravand/router'
import { createRouter } from '@tanstack/react-router'
import { z } from 'zod'

z.config(z.locales.fa())

export const queryClient = createQueryClient({ errors })
export const router = createRouter({
  routeTree,
  context: { queryClient, auth },
  defaultPendingComponent: PendingPage,
  defaultErrorComponent: ErrorPage,
  defaultNotFoundComponent: NotFoundPage,
  // MainLayout scrolls the page inside the shell: open a new page at its top, restore on Back.
  scrollRestoration: true,
  scrollToTopSelectors: ['[data-slot="main-content"]'],
})
```

```tsx
// routes/__root.tsx — mount RavandProvider inside the router so modals can use router hooks
import { RavandProvider } from '@bonyad/ravand/app'
import type { RavandRouterContext } from '@bonyad/ravand/router'
import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'

export const Route = createRootRouteWithContext<RavandRouterContext>()({
  component: () => (
    // Defaults to English (en-US), LTR. Pass locale="fa-IR" for a Persian RTL panel.
    <RavandProvider locale="fa-IR" errors={errors}>
      <Outlet />
    </RavandProvider>
  ),
})
```

### 3. Theme

Light and dark mode come built in (`next-themes`: a `class` on `<html>`, following the system by
default), shared with sonner's toasts. Drop `ThemeToggle` into the header, read or set the theme
with `useTheme()`, pass options with `theme={{ defaultTheme: 'dark' }}`, or `theme={false}` when
your app mounts its own `ThemeProvider`:

```tsx
import { ThemeToggle } from '@bonyad/ravand/app'

;<MainLayout brand={<Logo />} toolbar={<ThemeToggle className="ms-auto" />} />
```

### 4. Protect the panel

`guard()` on the protected layout redirects signed-out users to `auth.loginPath?redirect=…`. The
`redirect` value is always relative to the app (`/orders?page=2`), even when the router has a
`basepath`: the login page can `navigate({ to: search.redirect })` as is.

---

## Languages and direction

Language (`locale`) and reading direction (`dir`) are separate. `RavandProvider` mounts both
`DirectionProvider` and `LocaleProvider`, defaulting to English (`locale="en-US"`, `dir="ltr"`).
When you omit `dir`, it defaults to the direction the locale is written in (`localeDirection(locale)`),
and you can always override `dir` independently. Always match `<html lang>` and `<html dir>`.

### Persian (RTL)

Set `<html lang="fa" dir="rtl">` and pass `locale="fa-IR"`. Built-in Persian texts, Persian digits,
Jalali dates, toman as the default money unit, and `dir="rtl"` activate together:

```tsx
import { RavandProvider } from '@bonyad/ravand/app'
import { Outlet } from '@tanstack/react-router'

export function PersianPanel() {
  return (
    <RavandProvider locale="fa-IR" errors={errors}>
      <Outlet />
    </RavandProvider>
  )
}
```

### English (LTR)

`<RavandProvider>` alone is English (`en-US`, LTR). Set `<html lang="en" dir="ltr">` and add
`currency` when formatting money cells or inputs:

```tsx
import { RavandProvider } from '@bonyad/ravand/app'
import { Outlet } from '@tanstack/react-router'

export function EnglishPanel() {
  return (
    <RavandProvider
      currency="USD"
      errors={errors}
      strings={{ emptyList: 'No orders yet' }}
    >
      <Outlet />
    </RavandProvider>
  )
}
```

### Any other language

Numbers, separators, month names, first weekday, and currency symbols come from `Intl` for any
BCP 47 locale. Pass `strings` for Ravand's texts and `uiStrings` for `@bonyad/ui`'s built-in texts
(any missing key falls back to English), and read them in your own components with `useRavandStrings()`:

```tsx
import { RavandProvider } from '@bonyad/ravand/app'
import { Outlet } from '@tanstack/react-router'

export function GermanPanel() {
  return (
    <RavandProvider
      locale="de-DE"
      currency="EUR"
      strings={{
        save: 'Speichern',
        cancel: 'Abbrechen',
        emptyList: 'Keine Einträge',
      }}
      uiStrings={{ Close: 'Schließen', 'Pick a date': 'Datum wählen' }}
      errors={errors}
    >
      <Outlet />
    </RavandProvider>
  )
}
```

### Switching language at run time

Use `localeDirection(locale)` from `@bonyad/ui/lib/locale` to sync `<html>` with the active locale:

```tsx
import { useEffect, useState } from 'react'
import { RavandProvider, type RavandStrings } from '@bonyad/ravand/app'
import { localeDirection } from '@bonyad/ui/lib/locale'
import type { UiStrings } from '@bonyad/ui/lib/ui-strings'
import { Outlet } from '@tanstack/react-router'

const RAVAND_STRINGS: Record<string, Partial<RavandStrings>> = {
  'de-DE': { save: 'Speichern', cancel: 'Abbrechen' },
}
const UI_STRINGS: Record<string, Partial<UiStrings>> = {
  'de-DE': { Close: 'Schließen', 'Pick a date': 'Datum wählen' },
}

export function SwitchablePanel() {
  const [locale, setLocale] = useState('en-US')
  const dir = localeDirection(locale)

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = dir
  }, [locale, dir])

  return (
    <RavandProvider
      locale={locale}
      dir={dir}
      currency={locale === 'de-DE' ? 'EUR' : undefined}
      strings={RAVAND_STRINGS[locale]}
      uiStrings={UI_STRINGS[locale]}
      errors={errors}
    >
      <button type="button" onClick={() => setLocale('fa-IR')}>
        فارسی
      </button>
      <Outlet />
    </RavandProvider>
  )
}
```

### Choosing digits or calendar in the locale tag

A locale brings its calendar: Jalali for `fa-IR`, Buddhist for `th-TH`, Gregorian for most others,
`ar-SA` included. Hijri and Hebrew can't be shown and become Gregorian. BCP 47 Unicode extensions pick
other digits (`nu`) or another calendar (`ca`) without changing the language:

```tsx
// Persian texts with Gregorian dates and Latin digits
<RavandProvider locale="fa-IR-u-ca-gregory-nu-latn" errors={errors}>
  <Outlet />
</RavandProvider>
```

### Font for another script

`@bonyad/ui/styles.css` uses `--ui-font-fa` (YekanBakh) for Arabic-script languages (`fa`, `ar`,
`ur`, `ckb`, `ps`, `sd`, `ug`) and `--ui-font-en` (Inter / system) for every other language. Add
another script in your stylesheet with `:lang(...)`:

```css
@import '@bonyad/ui/styles.css';
@import '@bonyad/ravand/styles.css';

:lang(ja) {
  --ui-font-sans: 'Noto Sans JP', ui-sans-serif, system-ui, sans-serif;
}
```

### Limits

- Only English and Persian texts ship with `@bonyad/ravand` and `@bonyad/ui`. Other languages pass
  their own `strings` and `uiStrings` (omitted keys fall back to English).
- Date pickers and filter ranges render Jalali (`persian`) or Gregorian-month calendar grids; other
  calendars (such as Hijri or Hebrew) fall back to Gregorian so grids and formatted dates match.

---

## Building a URL-driven list

Define your URL contract once in Zod, attach it to the route, and connect it to `useAppTable`:

```ts
// modules/Orders/schemas.ts — the list's URL contract
import { dateRange, tableSearch } from '@bonyad/ravand/table'
import { z } from 'zod'

export const ordersSearch = tableSearch({
  filters: {
    q: z.string().optional().meta({ label: 'جستجو' }),
    status: z
      .array(z.enum(ORDER_STATUSES))
      .optional()
      .meta({ label: 'وضعیت', options: ORDER_STATUS_LABELS }),
    createdAt: dateRange().optional().meta({ label: 'تاریخ ثبت' }),
  },
  sort: ['code', 'total', 'createdAt'],
  defaultSort: '-createdAt',
})
```

```tsx
// routes/(app)/orders/index.tsx — thin route file
import { tableSearchMiddlewares } from '@bonyad/ravand/table'
import { IconPackage } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(app)/orders/')({
  staticData: { title: 'سفارش‌ها', icon: IconPackage, menu: { order: 1 } },
  validateSearch: ordersSearch,
  search: { middlewares: tableSearchMiddlewares(ordersSearch) }, // keeps defaults out of the URL
  component: OrdersPage,
})
```

```tsx
// modules/Orders/Page.tsx
import { PageLayout } from '@bonyad/ravand/layouts'
import { useAppTable, useTableSearch } from '@bonyad/ravand/table'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

const route = getRouteApi('/(app)/orders/')

export function OrdersPage() {
  const search = route.useSearch()
  const orders = useQuery({
    ...ordersQuery(search),
    placeholderData: keepPreviousData,
  })
  const table = useAppTable({
    ...useTableSearch(route, ordersSearch),
    columns: orderColumns,
    data: orders.data?.items ?? [],
    rowCount: orders.data?.total,
  })

  return (
    <PageLayout actions={<CreateOrderButton />}>
      <table.AppTable>
        <table.DataTableToolbar />
        <table.DataTableSelectionBar>
          {(rows: Order[], clear) => (
            <BulkDeleteButton orders={rows} onDone={clear} />
          )}
        </table.DataTableSelectionBar>
        <table.DataTable query={orders} />
        <table.DataTablePagination />
      </table.AppTable>
    </PageLayout>
  )
}
```

```tsx
// modules/Orders/components/OrderColumns.tsx
import { createAppColumnHelper, selectColumn } from '@bonyad/ravand/table'

const col = createAppColumnHelper<Order>()
export const orderColumns = col.columns([
  selectColumn<Order>(),
  col.accessor('code', { header: 'کد', cell: ({ cell }) => <cell.LtrCell /> }),
  col.accessor('status', {
    header: 'وضعیت',
    cell: ({ cell }) => (
      <cell.StatusCell
        labels={ORDER_STATUS_LABELS}
        colors={ORDER_STATUS_COLORS}
      />
    ),
  }),
  col.accessor('total', {
    header: 'مبلغ', // sortable when `total` is in the schema's `sort`
    cell: ({ cell }) => <cell.MoneyCell />,
  }),
  col.display({
    id: 'actions',
    cell: ({ row }) => <OrderRowActions order={row.original} />,
  }),
])
```

| Table building block                                                                           | What it handles for you                                                                                                                                                                                                                             |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tableSearch`                                                                                  | Zod URL contract; invalid params fall back to defaults; 1-based `page` or `cursor` pagination                                                                                                                                                       |
| `useTableSearch`                                                                               | Controlled `pagination` / `sorting` synced to the URL; filter/sort resets to page 1, replaces history, and debounces text input                                                                                                                     |
| `table.DataTableToolbar`                                                                       | Auto-renders controls from schema + `.meta()`, active filter chips, mobile filter `Drawer`, «پاک کردن فیلترها», and column visibility; pass children with `bind(key)` to extend                                                                     |
| `table.DataTable`                                                                              | shadcn `Table` on desktop and automatic responsive cards on mobile (`layout="auto" \| "table" \| "cards"`, `meta.card`, `renderCard`), with card sort & select-all, skeletons, error/empty states, refresh spinner, and sticky inline-end `actions` |
| `table.DataTablePagination`                                                                    | Offset pagination («صفحهٔ ۲ از ۷») or cursor pagination (`cursors={{ next, prev }}`) + page size selector                                                                                                                                            |
| `table.DataTableSelectionBar`                                                                  | Appears when rows are selected via `selectColumn()`, rendering your bulk actions                                                                                                                                                                    |
| `header.DataTableColumnHeader`                                                                 | Sort menu enabled only for fields listed in `sort`                                                                                                                                                                                                  |
| `cell.TextCell`, `NumberCell`, `MoneyCell`, `DateCell`, `StatusCell`, `BooleanCell`, `LtrCell` | Formatted for the active `locale` and `currency` (with «—» for empty values); `<cell.LtrCell className="font-mono" />` takes span props, and `<cell.LtrCell digits />` shows a phone number or national ID in the panel's digits                    |

`dateRange()` is recognised however it is wrapped (`dateRange().meta({ … })`, `.optional()`
before or after `.meta()`), invalid or impossible dates in the URL (`2026-02-30~`, a range whose
start is after its end) are dropped, and `parseDateRange` returns `undefined` for them.
`dateRange({ maxDays: 31 })` also limits the calendar and drops a longer range. A schema
derived with `ordersSearch.extend({ tab: z.string().optional() })` keeps the list's settings: use
it with `validateSearch`, `tableSearchMiddlewares` and `useTableSearch` like the original (the
added keys are plain search params, not filters).

Need a simple in-memory table inside a tab or dialog? Skip `tableSearch` and just use `useAppTable({ columns, data })` + `<table.DataTable />`.

---

## Building a reusable form (page & dialog)

Every field renders shadcn's `<Field>` markup, infers `required` from your Zod schema, displays validation errors after touch or submit, and receives mapped server field errors automatically:

```tsx
import {
  Form,
  FormActions,
  useAppForm,
  useLeaveGuard,
} from '@bonyad/ravand/form'
import { FieldGroup } from '@bonyad/ui/field'

const form = useAppForm({
  defaultValues: order ? toOrderFormValues(order) : emptyOrderForm,
  validators: { onChange: orderFormSchema },
  onSubmit: async ({ value }) => {
    await save.mutateAsync(orderFormSchema.parse(value))
    onSuccess()
  },
})
useLeaveGuard(form)

return (
  <Form form={form}>
    <FieldGroup>
      <form.AppField name="code">
        {(f) => <f.Input label="کد سفارش" dir="ltr" />}
      </form.AppField>
      <form.AppField name="total">
        {(f) => <f.MoneyInput label="مبلغ" />}
      </form.AppField>
      <form.AppField name="createdAt">
        {(f) => <f.DatePicker label="تاریخ ثبت" />}
      </form.AppField>
    </FieldGroup>
    <FormActions>
      <form.SubmitButton>ذخیره</form.SubmitButton>
    </FormActions>
  </Form>
)
```

### Built-in form fields

| Field              | Renders (`@bonyad/ui`)         | Value type                                           |
| ------------------ | ------------------------------ | ---------------------------------------------------- |
| `Input`            | `Input`                        | `string`                                             |
| `Textarea`         | `Textarea`                     | `string`                                             |
| `PasswordInput`    | `PasswordInput`                | `string`                                             |
| `NumberInput`      | `NumberInput`                  | `number \| undefined`                                |
| `MoneyInput`       | `MoneyInput`                   | `number \| undefined`                                |
| `Select`           | `Select`                       | `string \| undefined`                                |
| `NativeSelect`     | `NativeSelect`                 | `string \| undefined`                                |
| `Combobox`         | `Combobox`                     | `string \| undefined`, or `string[]` with `multiple` |
| `AsyncCombobox`    | `Combobox` + TanStack Query    | Selected id (`string \| undefined`)                  |
| `Autocomplete`     | `Autocomplete`                 | `string` (any text, not only a suggestion)           |
| `TokenInput`       | `TokenInput`                   | `string[]`                                           |
| `Listbox`          | `Listbox`                      | `string \| undefined`, or `string[]` with `multiple` |
| `Checkbox`         | `Checkbox`                     | `boolean`                                            |
| `RadioGroup`       | `RadioGroup` in a `FieldSet`   | `string \| undefined`                                |
| `Rating`           | `Rating`                       | `number \| null`                                     |
| `SegmentedControl` | `SegmentedControl`             | `string \| undefined`                                |
| `Switch`           | `Switch`                       | `boolean`                                            |
| `Slider`           | `Slider`                       | `number`                                             |
| `DatePicker`       | `DatePicker` (locale calendar) | ISO `"yyyy-MM-dd"` (`''` when empty)                 |
| `DateRangePicker`  | `DateRangePicker`              | `{ from, to? }` ISO \| `undefined`                   |
| `DateInput`        | `DateInput` (typed)            | ISO `"yyyy-MM-dd"` (`''` when empty)                 |
| `TimeInput`        | `TimeInput`                    | `"HH:mm"` (`''` when empty)                          |
| `ColorPicker`      | `ColorPicker`                  | hex `string` (`"#0ea5e9"`)                           |
| `InputOTP`         | `InputOTP`                     | `string` (Latin digits)                              |
| `FileDropzone`     | `FileDropzone`                 | `File[]`                                             |

**Options:** `Select`, `NativeSelect`, `Combobox`, `Listbox` and `RadioGroup` take a value → label record, or a list of `{ value, label, disabled }`. Use the list for numeric ids (JavaScript sorts such keys of a record) and for one disabled option.

**After a failed submit** the first invalid field gets the focus and scrolls into view, also for server field errors.

**Custom app fields:** build them with `useFieldProps()` (gives you `id`, value, handlers, `invalid`, error, and required label) inside `FieldFrame` (label, description and error markup) and register them via `ravandForm.extendForm({ fieldComponents })`.

### A lighter form hook

`useAppForm` registers every field, so a panel that uses it bundles every one of them, the
date pickers and the `raqam` number inputs included. Importing anything else from
`@bonyad/ravand/form` (`Form`, `FormActions`, `fieldContext`, …) pulls in no field. When a panel
uses only a few fields, register just those with TanStack's own `createFormHook`; each field is
exported as `<Name>Field`, and keeps its name on `field`:

```ts
// modules/Panel/form.ts
import {
  fieldContext,
  formContext,
  InputField,
  SelectField,
  SubmitButton,
} from '@bonyad/ravand/form'
import { createFormHook } from '@tanstack/react-form'

export const { useAppForm, withForm, withFieldGroup } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { Input: InputField, Select: SelectField },
  formComponents: { SubmitButton },
})
// <form.AppField name="title">{(field) => <field.Input label="عنوان" />}</form.AppField>
```

`Form`, `FormActions`, `FormDialog` and `useLeaveGuard` work the same with this hook.

---

## Layouts & dialogs

### Layouts from route metadata

- **`MainLayout`** renders the protected app shell and builds the shadcn `Sidebar` automatically from route `staticData.menu` (respecting `staticData.permission`). Pass `bottomNavigation` (or `bottomNavigation={{ variant: 'floating' | 'docked', maxItems: 5 }}`) to enable an animated, Apple safe-area-aware mobile bottom navigation bar (`< md`), with optional per-route pinning via `staticData.menu.bottom` and a shorter label for the bar via `staticData.menu.shortTitle`. When routes overflow the bar, its "More" button opens the whole menu in a bottom drawer.
- **`MainLayoutError`** serves as the protected layout's `errorComponent`, keeping navigation visible when a user hits a denied route («دسترسی ندارید»).
- **`PageLayout`** renders breadcrumbs from matched routes' `staticData.title`, the route's `staticData.description` under the title (unless you pass `description`), sets `document.title`, and slots page actions cleanly.
- **`TabLayout`** turns child routes with `staticData.tab` into permission-aware link tabs. Use it directly as `component: TabLayout`: its title and description come from the route's `staticData`. `beforeTabs` puts content, such as an import's steps, between the header and the tabs.

### Reuse any form in a responsive dialog

```tsx
import {
  FormDialog,
  createModal,
  showModal,
  useModal,
} from '@bonyad/ravand/dialog'

export const CreateOrderDialog = createModal(() => {
  const modal = useModal()
  return (
    <FormDialog title="سفارش جدید">
      <OrderForm onSuccess={() => void modal.hide()} />
    </FormDialog>
  )
})

// Trigger from anywhere — no local open/close useState boilerplate:
showModal(CreateOrderDialog)
```

`FormDialog` renders a `Dialog` on desktop and a `Drawer` on mobile (as every overlay of `@bonyad/ui` does), moving `<FormActions>` into the footer automatically, always after «انصراف» ("Cancel"), so the button order is the same on both. For custom modals, spread `modalDialogProps(useModal())` onto any shadcn `Dialog`, `AlertDialog`, `Sheet`, or `Drawer`. `await showModal(…)` gives the value passed to `modal.resolve(value)`, or `undefined` when the modal just closes. Type it on the variable: `const reason: string | undefined = await showModal(CancelDialog, { order })`.

---

## Keyboard shortcuts

Ravand mounts TanStack Hotkeys' `HotkeysProvider` in `RavandProvider`, and every layer registers the
same keys (`ravandHotkeys`), so every panel feels the same:

| Keys                    | Where                            | Action                                                                                 |
| ----------------------- | -------------------------------- | -------------------------------------------------------------------------------------- |
| `Mod+K`                 | `CommandPalette`                 | Pages from the menu, every named shortcut on the page, the theme, your own commands    |
| `?`                     | `RavandProvider`                 | The shortcuts of the current page, with a switch for single-key shortcuts (WCAG 2.1.4) |
| `Mod+B`                 | `MainLayout`                     | Toggle the sidebar                                                                     |
| `staticData.hotkey`     | `MainLayout` (`useRouteHotkeys`) | Open a route, e.g. `['G', 'O']`; a tab's key works on its siblings                     |
| `Mod+S` / `Mod+Enter`   | `Form`                           | Submit the form that has focus (on a page or in `FormDialog`)                          |
| `/`                     | `DataTableToolbar`               | Jump to the search box                                                                 |
| `J` / `K`, `X`, `Enter` | `DataTable`                      | Next / previous row, select it, open its link                                          |
| `Escape`                | `DataTableSelectionBar`          | Clear the selection                                                                    |
| `C`                     | `CreateButton`                   | Press the page's "new" button                                                          |

While a Ravand dialog is open (`createModal`, `ConfirmButton`, the palette, `?`) the page's
shortcuts pause. Register your own with TanStack's `useHotkey`; a `meta.name` puts it in `?` and in
the palette:

```tsx
import { useHotkey } from '@tanstack/react-hotkeys'

useHotkey('Mod+E', exportOrders, { meta: { name: 'خروجی اکسل' } })
```

The "new" button of every list (a table, cards, a tree or a calendar) is a `CreateButton` in
`PageLayout`'s `actions`: `C` presses it, the key shows on it (not on a phone), and nothing renders
without the permission:

```tsx
import { CreateButton } from '@bonyad/ravand/layouts'

<CreateButton render={<Link to="/orders/new" />} permission="orders.write">سفارش جدید</CreateButton>
<CreateButton onClick={() => void showModal(CreateOrderDialog)}>سفارش جدید</CreateButton>
```

Pass TanStack's provider props through `RavandProvider`'s `hotkeys` (e.g. to save the single-key
switch with `suspendCharacterKeys` / `onSuspendCharacterKeysChange`).

---

## Let an assistant work the page

`createPanelAgent` gives the model behind your own assistant five tools: `read_page`, `find`,
`set_fields`, `press` and `open_page`. It brings no model and no chat window.

```ts
import { createPanelAgent } from '@bonyad/ravand/agent'

import { router } from '@/router'

export const panelAgent = createPanelAgent({ router })

// The model called a tool:
const tool = panelAgent.tools.find(({ name }) => name === call.name)
const result = await tool?.run(call.arguments, { signal })
```

- **A person saves.** `SubmitButton`, the answers of `ConfirmButton` and `showConfirm`, and a destructive
  `RowAction` refuse the assistant. So does any TanStack mutation that starts from what it pressed or
  changed. Mark what saves in another way, such as a plain `fetch` or after a pause:
  `data-agent-confirm="Sends the invoice"`.
- **Form fields are private.** The assistant can fill them, and is told only whether each is empty, filled
  or invalid. `<field.Select agent="readable" />` shows it one's value, `agent="hidden"` takes one away.
  Filters and tables are readable, so put `data-agent-hidden` around what it must not read.
- **Undo.** `panelAgent.changes()` lists what it changed (`subscribe` fits `useSyncExternalStore`),
  `undo()` puts it back and leaves what the person changed after it, `keep()` forgets the list.
- **Its own window** isn't modal and carries `data-agent-hidden`. Reload the page on sign-out: the bridge
  can't be taken apart.

Text it reads from the page was written by people. The tools say so to the model, but what keeps a page
safe is that no tool can save.

---

## Escape hatches & incremental adoption

You don't need a big-bang rewrite to adopt Ravand:

- Adopt one feature at a time alongside existing routes (see the [Adoption Guide](https://bonyad-landing.vercel.app/docs/adoption)).
- Write raw TanStack Router / Query / Table / Form or raw `@bonyad/ui` code whenever a screen needs custom behavior.
- Extend table or form registries with `ravandTableOptions` and `ravandForm.extendForm`.
