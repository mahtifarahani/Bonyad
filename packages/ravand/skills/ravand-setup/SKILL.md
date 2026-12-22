---
name: ravand-setup
description: >-
  Start a Ravand admin panel: packages, the two stylesheets, zod's Persian locale, createQueryClient
  with the app's ErrorsAdapter, the router context (queryClient, auth), default pages, RavandProvider
  in the root route, and guard() + MainLayout on the protected layout. Use when creating a panel or
  wiring auth, permissions or error handling.
metadata:
  type: core
  library: '@bonyad/ravand'
  library_version: '0.x'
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
pnpm add @bonyad/ravand @bonyad/ui @tabler/icons-react @tanstack/react-router @tanstack/react-query @tanstack/react-table @tanstack/react-form zod
pnpm add -D @tanstack/router-plugin tailwindcss @tailwindcss/vite
```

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
    <RavandProvider errors={errors}>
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
  toMessage: (error) =>
    error instanceof Error ? error.message : 'خطای ناشناخته',
  toFieldErrors: (error) => (error instanceof ApiError ? error.fields : null),
  toStatus: (error) => (error instanceof ApiError ? error.status : undefined),
} satisfies ErrorsAdapter
```

## Rules

- `RavandProvider` replaces DirectionProvider/TooltipProvider/Toaster and next-themes'
  ThemeProvider; don't add them again (`theme={false}` if the app keeps its own). `ThemeToggle`
  from `@bonyad/ravand/app` switches light / dark.
- `dir="ltr"` makes the panel English (Latin digits, Gregorian dates); `strings` overrides texts.
- New permission → add it to the `Permission` union.
- Don't check permissions in pages; `guard()` reads `staticData.permission` of every matched route.
