---
name: ravand-setup
description: >-
  Start a Ravand admin panel: packages, the two stylesheets, zod locale, createQueryClient with the
  app's ErrorsAdapter, the router context (queryClient, auth), default pages, RavandProvider in the
  root route (locale, dir, currency, strings, uiStrings), and guard() + MainLayout on the protected
  layout. Use when creating a panel or wiring auth, permissions, language, or error handling.
metadata:
  type: core
  library: '@bonyad/ravand'
  library_version: '1.x'
requires:
  - '@bonyad/ui#ui-setup'
  - '@tanstack/router-core#router-core'
  - '@tanstack/router-core#auth-and-guards'
sources:
  - bonyad:apps/demo/src/main.tsx
  - bonyad:apps/demo/src/router.ts
  - bonyad:apps/demo/src/routes/__root.tsx
  - bonyad:apps/demo/src/routes/(app)/__layout.tsx
  - bonyad:apps/demo/src/modules/Panel/auth.ts
  - bonyad:apps/demo/src/modules/Panel/errors.ts
---

# Ravand panel setup

Full files: `node_modules/@bonyad/ravand/dist/docs/recipes/setup.md` (or `ravand_get_recipe({ slug: "setup" })`). Scaffold a fresh panel, in the app's own folder, with `npx -y -p @bonyad/ravand-mcp ravand add panel "My shop" --locale fa-IR`.

```bash
pnpm add @bonyad/ui @bonyad/ravand @tabler/icons-react tailwind-variants \
  @tanstack/react-router @tanstack/react-query @tanstack/react-table @tanstack/react-form \
  @tanstack/react-hotkeys sonner zod
pnpm add -D @bonyad/ravand-mcp @tanstack/router-plugin tailwindcss @tailwindcss/vite
```

```css
/* src/styles/index.css */
@import '@bonyad/ui/styles.css';
@import '@bonyad/ravand/styles.css';
```

## Core files

```ts
// src/router.ts
export const queryClient = createQueryClient({ errors })
export const router = createRouter({
  routeTree,
  context: { queryClient, auth },
  defaultPreloadStaleTime: 0,
  defaultPendingComponent: PendingPage,
  defaultErrorComponent: ErrorPage,
  defaultNotFoundComponent: NotFoundPage,
  scrollRestoration: true,
  scrollToTopSelectors, // from '@bonyad/ravand/router'
})
```

```tsx
// src/main.tsx
z.config(z.locales.fa())
createRoot(root).render(
  <QueryClientProvider client={queryClient}>
    <RouterProvider router={router} />
  </QueryClientProvider>,
)

// src/routes/__root.tsx — RavandProvider inside the router so modals can use router hooks
export const Route = createRootRouteWithContext<RavandRouterContext>()({
  component: () => (
    <RavandProvider locale="fa-IR" errors={errors}>
      <Outlet />
    </RavandProvider>
  ),
})

// src/routes/(app)/__layout.tsx — single guard for auth + staticData.permission
export const Route = createFileRoute('/(app)')({
  beforeLoad: guard(),
  component: () => <MainLayout brand={brand} />,
  errorComponent: (props) => <MainLayoutError {...props} brand={brand} />,
})
```

```ts
// src/modules/Panel/auth.ts — typed Permission union
export type Permission = 'orders.read' | 'orders.write'
declare module '@bonyad/ravand/router' {
  interface Register {
    permission: Permission
  }
}
export const auth: RavandAuth = { isAuthenticated, can, loginPath: '/login' }

// src/modules/Panel/errors.ts — the only file that knows backend error format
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

## Rules

- `RavandProvider` mounts `DirectionProvider`, `LocaleProvider`, `Toaster`, and `ThemeProvider` (`theme={false}` to bring your own; `ThemeToggle` switches light/dark).
- Default locale is `en-US` (`dir="ltr"`). For Persian pass `locale="fa-IR"` (toman by default). For non-Persian panels displaying money (`MoneyCell`, `MoneyInput`, `formatMoney`), set `currency` (e.g. `currency="USD"`) on `<RavandProvider>` — without it, amounts format as bare numbers. Other languages pass `strings` and `uiStrings`. Keep `<html lang>` and `<html dir>` in sync.
- `isAuthenticated` answers at once. When the session comes back after a request (a token in memory, a refresh cookie), use `guard({ ready: sessionRestored })`: it waits for that promise first. Otherwise a reload signs the user out.
- Register new permissions in `Permission`; don't guard inside pages (`guard()` reads `staticData.permission`).
