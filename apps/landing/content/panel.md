# Build an admin panel with Ravand

`@bonyad/ravand` completes `@bonyad/ui` for building admin panels. It connects TanStack Router, TanStack Query, TanStack Table and TanStack Form to `@bonyad/ui`—pre-filling TanStack's own factories and adding panel chrome, authentication guards, URL-backed lists, form fields and imperative dialogs without hiding TanStack APIs. **`@bonyad/ui` is required** alongside `@bonyad/ravand`.

Import each feature from its dedicated module subpath—there is no root export:

| Subpath                  | Purpose                                                                             | Reference                                 |
| ------------------------ | ----------------------------------------------------------------------------------- | ----------------------------------------- |
| `@bonyad/ravand/app`     | `RavandProvider`, `createQueryClient`, `ErrorsAdapter`                              | [App reference](/docs/ravand/app)         |
| `@bonyad/ravand/router`  | Typed `staticData`, `guard()`, `useCan`, `useMenu`, `useBreadcrumbs`, default pages | [Router reference](/docs/ravand/router)   |
| `@bonyad/ravand/layouts` | `MainLayout`, `MainLayoutError`, `PageLayout`, `TabLayout`                          | [Layouts reference](/docs/ravand/layouts) |
| `@bonyad/ravand/table`   | `useAppTable`, `tableSearch`, `useTableSearch`, data-table parts and cells          | [Table reference](/docs/ravand/table)     |
| `@bonyad/ravand/form`    | `useAppForm`, `Form`, `FormActions`, `useLeaveGuard`, bound `field.*` inputs        | [Form reference](/docs/ravand/form)       |
| `@bonyad/ravand/dialog`  | `createModal`, `showModal`, `FormDialog`, `ConfirmButton`, `showConfirm`            | [Dialog reference](/docs/ravand/dialog)   |

## Install and configure

If you have not configured `@bonyad/ui` yet, start with [Build your first screen](/docs/start). Then add `@bonyad/ravand` (with `@bonyad/ui` and the TanStack peer dependencies) plus `@bonyad/ravand-mcp` for the `ravand` CLI (`ravand add`, `ravand check`):

```bash
pnpm add @bonyad/ui @bonyad/ravand tailwind-variants @tabler/icons-react \
  @tanstack/react-router @tanstack/react-query @tanstack/react-table @tanstack/react-form \
  @tanstack/react-hotkeys sonner zod
pnpm add -D @bonyad/ravand-mcp @tanstack/router-plugin tailwindcss @tailwindcss/vite
```

If you write code with an AI assistant (Claude Code, Cursor, Codex, ...), add **both** MCP servers to its config—a panel uses both `@bonyad/ui` and `@bonyad/ravand`, and `@bonyad/ravand-mcp` does not contain the UI components (see [Agents, MCP servers, CLI and Sketch](/docs/agents) for `.mcp.json`):

```bash
claude mcp add bonyad-ui -- pnpm dlx @bonyad/ui-mcp
claude mcp add bonyad-ravand -- pnpm dlx @bonyad/ravand-mcp
```

Import both stylesheets once in your app's CSS entry (for example `src/styles/index.css`). `@bonyad/ui/styles.css` already includes Tailwind, so do not add `@import "tailwindcss"` again.

```css
@import '@bonyad/ui/styles.css';
@import '@bonyad/ravand/styles.css';
```

Configure the TanStack Router Vite plugin with `routeToken: '__layout'` so folder layout files use `__layout.tsx`:

```ts
// vite.config.ts
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
      routeToken: '__layout',
    }),
    react(),
    tailwindcss(),
  ],
})
```

## Errors adapter and query client

Put backend error parsing in one file (`src/modules/Panel/errors.ts`) so forms, tables, confirm dialogs and toasts share the same mapping:

```ts
// src/modules/Panel/errors.ts
import type { ErrorsAdapter } from '@bonyad/ravand/app'

import { ApiError } from '@/modules/API/client'

export const errors = {
  // Only an ApiError's message reaches the user: any other (a lost connection) is the browser's, in
  // English. For your own text throw new ApiError(text, 422, null).
  toMessage: (error) =>
    error instanceof ApiError
      ? error.message
      : 'خطایی رخ داد. دوباره تلاش کنید.',
  toFieldErrors: (error) => (error instanceof ApiError ? error.fields : null),
  toStatus: (error) => (error instanceof ApiError ? error.status : undefined),
} satisfies ErrorsAdapter
```

Pass the adapter to `createQueryClient({ errors })`. It returns a standard TanStack `QueryClient` with panel defaults:

- Queries do not refetch on window focus, never retry HTTP 4xx errors (via `errors.toStatus`), and retry other failures at most twice.
- Mutations never retry.
- Successful mutations read `meta.successMessage` (shows a Sonner toast) and `meta.invalidates` (invalidates and awaits each query key).
- Failed mutations show one error toast unless `meta.errorMessage === false`, `errors.toFieldErrors(error)` returned field errors, or the error was marked handled via `markErrorHandled(error)` (which Ravand's `Form` and `ConfirmButton` call automatically).

```ts
// src/modules/Orders/api.ts
import { mutationOptions } from '@tanstack/react-query'
import { request } from '@/modules/API/client'

export const saveOrder = (id?: string) =>
  mutationOptions({
    mutationFn: (input: OrderInput) =>
      id
        ? request<Order>(`/api/orders/${id}`, { method: 'PUT', json: input })
        : request<Order>('/api/orders', { method: 'POST', json: input }),
    meta: {
      successMessage: id ? 'سفارش ویرایش شد.' : 'سفارش ثبت شد.',
      invalidates: [['orders']],
    },
  })
```

Pass `config` to `createQueryClient({ errors, config })` to override any TanStack `QueryClientConfig` option.

## Auth and typed permissions

Ravand stores no tokens or user state. Instead, declare your permission union once via module augmentation on `@bonyad/ravand/router` so typos in `staticData.permission` or `useCan()` fail TypeScript compilation, and expose a `RavandAuth` object:

```ts
// src/modules/Panel/auth.ts
import type { RavandAuth } from '@bonyad/ravand/router'

export type Permission =
  | 'orders.read'
  | 'orders.write'
  | 'logs.read'
  | 'reports.read'

declare module '@bonyad/ravand/router' {
  interface Register {
    permission: Permission
  }
}

export const auth: RavandAuth = {
  isAuthenticated: () => hasActiveSession(),
  can: (permission) => currentPermissions().has(permission),
  loginPath: '/login',
}
```

Route guards control client navigation only. Always enforce permissions on your backend endpoints as well.

## Router and root provider

Create the query client and router in `src/router.ts`, passing `{ queryClient, auth }` as router context and registering Ravand's default `PendingPage`, `ErrorPage` and `NotFoundPage`:

```ts
// src/router.ts
import { createQueryClient } from '@bonyad/ravand/app'
import { ErrorPage, NotFoundPage, PendingPage } from '@bonyad/ravand/router'
import { createRouter } from '@tanstack/react-router'

import { auth } from '@/modules/Panel/auth'
import { errors } from '@/modules/Panel/errors'
import { routeTree } from '@/routeTree.gen'

export const queryClient = createQueryClient({ errors })

export const router = createRouter({
  routeTree,
  context: { queryClient, auth },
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
```

In `src/main.tsx`, configure Zod's locale (use `z.config(z.locales.fa())` for Persian validation messages) and render `QueryClientProvider` around `RouterProvider`:

```tsx
// src/main.tsx
import { StrictMode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { createRoot } from 'react-dom/client'
import * as z from 'zod'

import { queryClient, router } from '@/router'
import '@/styles/index.css'

z.config(z.locales.fa())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
```

Mount `RavandProvider` in `src/routes/__root.tsx`, inside the router. That allows modals opened imperatively with `showModal` to call `Link`, `useNavigate` and other router hooks.

```tsx
// src/routes/__root.tsx
import { RavandProvider } from '@bonyad/ravand/app'
import type { RavandRouterContext } from '@bonyad/ravand/router'
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'

import { errors } from '@/modules/Panel/errors'

export const Route = createRootRouteWithContext<RavandRouterContext>()({
  component: () => (
    // Defaults to English (en-US, LTR). Pass locale="fa-IR" for Persian (RTL).
    <RavandProvider locale="fa-IR" errors={errors}>
      <Outlet />
    </RavandProvider>
  ),
})
```

`RavandProvider` mounts `DirectionProvider`, `LocaleProvider`, `ThemeProvider`, `HotkeysProvider`, `ErrorsContext`, `ModalProvider`, and Sonner's `Toaster` in one place—do not mount them again separately. It defaults to `locale="en-US"` and `dir={localeDirection(locale)}` (`"ltr"`). For a Persian RTL panel, set `<html lang="fa" dir="rtl">` and pass `locale="fa-IR"`. For any other language (such as German), pass `locale="de-DE"`, `currency="EUR"`, `strings` (Ravand's texts), and `uiStrings` (`@bonyad/ui`'s texts); missing keys fall back to English. See [Languages and direction](/docs/persian).

## Protected layout and guards

Put `guard()` once on the pathless protected layout route `src/routes/(app)/__layout.tsx`:

```tsx
// src/routes/(app)/__layout.tsx
import { MainLayout, MainLayoutError } from '@bonyad/ravand/layouts'
import { guard } from '@bonyad/ravand/router'
import { createFileRoute } from '@tanstack/react-router'

const brand = <strong className="px-2 py-1 text-lg">روند</strong>

export const Route = createFileRoute('/(app)')({
  beforeLoad: guard(),
  component: () => <MainLayout brand={brand} bottomNavigation />,
  errorComponent: (props) => (
    <MainLayoutError {...props} brand={brand} bottomNavigation />
  ),
})
```

Pass `bottomNavigation` (optional) on `MainLayout` and `MainLayoutError` to enable an animated mobile bottom navigation bar below `md` (`variant: 'floating' | 'docked'`, `maxItems`, `showMore`, `labelVisibility`) with Apple iOS safe-area support (`viewport-fit=cover`). Extra menu items move into a "More" button that opens the mobile sidebar sheet, and routes can opt in or out via `staticData.menu.bottom`.

On every navigation under `/(app)`:

1. If `auth.isAuthenticated()` is `false`, `guard()` throws a redirect to `${auth.loginPath}?redirect=<encoded current href>`.
2. It inspects every matched route's `staticData.permission`. If any fails `auth.can(permission)`, it throws `AccessDeniedError`.
3. `MainLayoutError` wraps `ErrorPage` inside `MainLayout`, so an "access denied" screen keeps the sidebar visible and lets the user navigate elsewhere.

`auth.isAuthenticated()` answers at once. When the session comes back only after a request (a token kept in memory, a refresh cookie), a signed-in user who reloads the page would count as signed out. Pass `ready`, and `guard()` waits for it first. Return the same promise every time, because `guard()` calls it before each navigation. Let `refreshSession` resolve when nobody is signed in, and reject only when the request itself fails: the route then shows its error page.

```ts
// src/modules/Panel/auth.ts
let restored: Promise<void> | undefined
/** Asks the server once who is signed in; `isAuthenticated` then reads the result. */
export const sessionRestored = () => (restored ??= refreshSession())

// src/routes/(app)/__layout.tsx
beforeLoad: guard({ ready: sessionRestored }),
```

Inside page components, never duplicate route access checks—use `useCan()` only for conditional UI elements such as action buttons or columns:

```tsx
import { useCan } from '@bonyad/ravand/router'

const can = useCan()
{
  can('orders.write') && <CreateOrderButton />
}
```

See the [setup recipe](/docs/recipes/setup) and [denied route recipe](/docs/recipes/denied) for the complete files from the demo app.

## Route metadata and layouts

`@bonyad/ravand/router` augments TanStack Router's `StaticDataRouteOption` with seven fields:

| Field                                                                                     | Used by                                                                                                                                                                                                                             |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title?: string`                                                                          | Sidebar label, tab label, breadcrumbs (`useBreadcrumbs`), `PageLayout` heading and `document.title`                                                                                                                                 |
| `description?: string`                                                                    | Subtitle shown under the title in `PageLayout` and `TabLayout` when no `description` prop is passed                                                                                                                                 |
| `icon?: RouteIcon`                                                                        | Tabler icon rendered in `MainLayout` via `useMenu()`                                                                                                                                                                                |
| `permission?: Permission \| readonly Permission[]`                                        | Enforced by `guard()`; routes without permission are hidden from `useMenu()` and `TabLayout`                                                                                                                                        |
| `menu?: { order?: number; bottom?: boolean; shortTitle?: string; badge?: ComponentType }` | Adds a non-parameterized route to the sidebar, ordered ascending; `bottom` pins or excludes it in mobile `bottomNavigation`, and `shortTitle` sets a shorter bar label; `badge` shows a component beside the title, such as a count |
| `tab?: { order?: number; badge?: ComponentType }`                                         | Adds a child route as a link tab in its parent's `TabLayout`                                                                                                                                                                        |
| `hotkey?: Hotkey`                                                                         | Keyboard shortcut (e.g. `['G', 'O']`) registered by `MainLayout` (`useRouteHotkeys`) to open the route; listed in `?` and `CommandPalette`                                                                                          |

### Section layout (`__layout.tsx`)

A folder's `__layout.tsx` sets a shared breadcrumb title and section-wide permission for every child route:

```ts
// src/routes/(app)/orders/__layout.tsx
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(app)/orders')({
  staticData: { title: 'سفارش‌ها', permission: 'orders.read' },
})
```

Keep nested routes in folders with a `__layout.tsx` rather than flat dotted files like `orders.new.tsx` without an `orders.tsx` layout, which hits a TanStack Router plugin generator bug.

### MainLayout

`MainLayout` renders shadcn's `Sidebar` populated by `useMenu()` (a `Sheet` on mobile) and a `SidebarInset` header with `SidebarTrigger`. Pass `brand` for the sidebar header and `toolbar` for top-bar controls such as a user menu or command trigger.

### PageLayout

`PageLayout` renders page chrome only: a `Breadcrumb` trail from `useBreadcrumbs()` whenever the route is nested (consecutive identical titles from a layout and its index route are collapsed into one), the page `<h1>`, optional `description`, `actions`, and `children`. It also updates `document.title`. Breadcrumb links to a list that calls `useRememberList('orders', search)` open it with the filters, sorting and page it last had.

```tsx
import { PageLayout } from '@bonyad/ravand/layouts'

export function OrderCreatePage() {
  return (
    <PageLayout description="ثبت سفارش جدید در سیستم." actions={<HelpButton />}>
      <OrderForm onSuccess={backToList} onCancel={backToList} />
    </PageLayout>
  )
}
```

For a chat, a map or a board, `fill` makes the page exactly as tall as the screen. The part that scrolls gets `min-h-0 flex-1 overflow-y-auto`:

```tsx
<PageLayout fill>
  <div className="min-h-0 flex-1 overflow-y-auto">…</div>
  <Composer />
</PageLayout>
```

### TabLayout

Use `TabLayout` as the component of a parent route whose child routes declare `staticData.tab`. Each tab renders a real `<Link>` so tabs have URLs, browser history works, and tabs whose `permission` fails `useCan()` are hidden while `guard()` still blocks direct URL access.

```tsx
// src/routes/(app)/orders/$id/__layout.tsx
import { createFileRoute } from '@tanstack/react-router'
import { orderQuery } from '@/modules/Orders/api'
import { OrderDetailPage } from '@/modules/Orders/modules/Detail/Page'

export const Route = createFileRoute('/(app)/orders/$id')({
  staticData: { title: 'سفارش' },
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(orderQuery(params.id)),
  component: OrderDetailPage,
})
```

```tsx
// src/modules/Orders/modules/Detail/Page.tsx
import { TabLayout } from '@bonyad/ravand/layouts'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { orderQuery } from '../../api'

const route = getRouteApi('/(app)/orders/$id')

export function OrderDetailPage() {
  const { id } = route.useParams()
  const { data: order } = useSuspenseQuery(orderQuery(id))
  return (
    <TabLayout title={`سفارش ${order.code}`} description={order.customer} />
  )
}
```

Child routes declare `staticData.tab` and render only their tab content (without another `PageLayout`):

```tsx
// src/routes/(app)/orders/$id/edit.tsx
import { createFileRoute } from '@tanstack/react-router'
import { OrderEditPage } from '@/modules/Orders/modules/Edit/Page'

export const Route = createFileRoute('/(app)/orders/$id/edit')({
  staticData: {
    title: 'ویرایش',
    tab: { order: 3 },
    permission: 'orders.write',
  },
  component: OrderEditPage,
})
```

See the [tabs recipe](/docs/recipes/tabs) for a full working detail view.

## Recommended project structure

Ravand panels keep routing files thin and place feature logic in recursive `src/modules/<Feature>/` folders:

```text
src/
  main.tsx
  router.ts
  styles/index.css
  routes/
    __root.tsx
    (app)/
      __layout.tsx
      orders/
        __layout.tsx
        index.tsx
        new.tsx
        $id/
          __layout.tsx
          index.tsx
          items.tsx
          edit.tsx
  modules/
    API/
      client.ts
    Panel/
      auth.ts
      errors.ts
    Orders/
      Page.tsx
      api.ts
      schemas.ts
      constants.ts
      types.ts
      components/
        OrdersTable/{columns.tsx,index.ts}
        OrderForm/{OrderForm.tsx,index.ts}
        OrderRowActions/{OrderRowActions.tsx,index.ts}
      hooks/
      utils/
      modules/
        Create/
          Page.tsx
        Detail/
          Page.tsx
          components/
            OrderSummary/{OrderSummary.tsx,index.ts}
            OrderStatusAction/{OrderStatusAction.tsx,index.ts}
        Edit/
          Page.tsx
  components/    # optional shared components (<Name>/<Name>.tsx + index.ts)
  hooks/         # optional shared hooks
  utils/         # optional shared utilities
  assets/        # optional static assets
```

Key conventions enforced by [`ravand check`](/docs/agents):

- Route files export only `Route`—no hooks, components or data-fetching functions.
- Pages read params and search via `getRouteApi(...)` instead of importing route files.
- Main feature pages live in `modules/<Feature>/Page.tsx` (exporting `<Feature>Page`); child pages live in recursive PascalCase sub-modules `modules/<Feature>/modules/<Sub>/Page.tsx` (exporting `<Feature><Sub>Page`, singular allowed).
- Every component lives in `components/<Name>/<Name>.tsx` with an `index.ts` barrel export (outside copied `components/ui`).
- Only `modules/<Feature>/api.ts` (or a sub-module `api.ts`) and `modules/API/` call the HTTP client or `fetch`.
- Import across modules (and shared `@/components`, `@/hooks`, `@/utils`) via `@/...` and within a feature module via relative paths.

## Next steps

- Build URL-driven tables and pagination in [Lists and tables](/docs/lists).
- Build reusable forms, validation and dialogs in [Forms and dialogs](/docs/forms).
- Scaffold features and check conventions automatically with [MCP servers, CLI and Sketch](/docs/agents).
