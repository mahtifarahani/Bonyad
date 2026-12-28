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

The full files are the `setup` recipe: `node_modules/@bonyad/ravand/dist/docs/recipes/setup.md`
(or `ravand_get_recipe({ slug: "setup" })`).

```bash
pnpm add @bonyad/ui @bonyad/ravand @tabler/icons-react \
  @tanstack/react-router @tanstack/react-query @tanstack/react-table @tanstack/react-form \
  @tanstack/react-hotkeys sonner zod
pnpm add -D @bonyad/ravand-mcp @tanstack/router-plugin tailwindcss @tailwindcss/vite
```

With an AI assistant, configure **both** `@bonyad/ui-mcp` and `@bonyad/ravand-mcp` (`claude mcp add bonyad-ui -- pnpm dlx @bonyad/ui-mcp` and `claude mcp add bonyad-ravand -- pnpm dlx @bonyad/ravand-mcp`).

```css
/* src/styles/index.css */
@import '@bonyad/ui/styles.css';
@import '@bonyad/ravand/styles.css';
```

## Files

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
  // MainLayout scrolls the page inside the shell: open a new page at its top, restore on Back.
  scrollRestoration: true,
  scrollToTopSelectors: ['[data-slot="main-content"]'],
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

// src/routes/__root.tsx — RavandProvider inside the router, so modals can use router hooks
export const Route = createRootRouteWithContext<RavandRouterContext>()({
  component: () => (
    // Defaults to English (en-US, LTR). Use locale="fa-IR" for Persian (RTL).
    <RavandProvider locale="fa-IR" errors={errors}>
      <Outlet />
    </RavandProvider>
  ),
})

// src/routes/(app)/__layout.tsx — the only guard; ?redirect= is app-relative (no basepath)
export const Route = createFileRoute('/(app)')({
  beforeLoad: guard(),
  component: () => <MainLayout brand={brand} />,
  errorComponent: (props) => <MainLayoutError {...props} brand={brand} />,
})
```

```ts
// src/modules/Panel/auth.ts — permissions are a registered union, so typos fail to compile
export type Permission = 'orders.read' | 'orders.write'
declare module '@bonyad/ravand/router' {
  interface Register {
    permission: Permission
  }
}
export const auth: RavandAuth = { isAuthenticated, can, loginPath: '/login' }

// src/modules/Panel/errors.ts — the only file that knows the backend's error format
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

- `RavandProvider` replaces DirectionProvider/LocaleProvider/Toaster and next-themes'
  ThemeProvider; don't add them again (`theme={false}` if the app keeps its own). `ThemeToggle`
  from `@bonyad/ravand/app` switches light / dark.
- Language and direction are separate: `RavandProvider` defaults to `locale="en-US"` (`dir="ltr"`).
  Pass `locale="fa-IR"` for Persian (`dir` defaults to `localeDirection(locale)`, toman by default).
  For any non-Persian panel that shows money (`MoneyCell`, `MoneyInput`, `formatMoney`), pass
  `currency` (ISO 4217, e.g. `currency="USD"` or `"EUR"`) on `<RavandProvider>` — without it,
  amounts render as bare numbers (`unit` only appends a text suffix). For languages other than
  English and Persian, also pass `strings` (Ravand texts) and `uiStrings` (`@bonyad/ui` texts;
  missing keys fall back to English). Keep `<html lang>` and `<html dir>` in sync (use
  `localeDirection(locale)` when switching at run time); override digits/calendar in the tag
  (`fa-IR-u-ca-gregory-nu-latn`). Date pickers render Jalali or Gregorian-month grids.
- New permission → add it to the `Permission` union.
- Don't check permissions in pages; `guard()` reads `staticData.permission` of every matched route.
