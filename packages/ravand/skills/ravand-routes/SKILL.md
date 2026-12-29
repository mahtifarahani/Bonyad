---
name: ravand-routes
description: >-
  Ravand route files and modules: thin file routes with staticData (title, icon, permission, menu,
  tab), the recursive module folder layout (`modules/<Feature>/Page.tsx` and
  `modules/<Feature>/modules/<Sub>/Page.tsx`), component barrels (`components/<Name>/index.ts`),
  layout routes (__layout.tsx), PageLayout and TabLayout, and the ravand check rules. Use when adding
  a page, a section, a tab or a menu entry.
metadata:
  type: core
  library: '@bonyad/ravand'
  library_version: '1.x'
requires:
  - ravand-setup
  - '@tanstack/router-core#router-core'
  - '@tanstack/router-core#data-loading'
sources:
  - bonyad:docs/ravand-guidelines.md
  - bonyad:apps/demo/src/routes
---

# Routes and modules

## Thin route files (route options only)

```tsx
// src/routes/(app)/orders/index.tsx
export const Route = createFileRoute('/(app)/orders/')({
  staticData: {
    title: 'سفارش‌ها',
    icon: IconPackage,
    menu: { order: 1 },
    hotkey: ['G', 'O'],
  },
  validateSearch: ordersSearch,
  search: { middlewares: tableSearchMiddlewares(ordersSearch) },
  component: OrdersPage,
})
```

- `staticData`: `title` (heading, breadcrumb, menu, tab), `description` (subtitle), `menu: { order, group?, bottom?, shortTitle?, badge? }` + `icon` (sidebar, mobile bottom bar & `CommandPalette`), `permission` (enforced by `guard()`, hides menu/tabs), `badge` (a component beside the menu or tab title; for counts return `<Badge shape="count" variant="secondary">`), `tab: { order, badge? }` (child tab of `TabLayout`), `hotkey: ['G', 'O']`.
- `__layout.tsx`: folder layout route (breadcrumb title, section permission). `loader`: `context.queryClient.ensureQueryData(…)`.
- A record's route (`$id`) also has, after its `loader`, `head: ({ loaderData }) => ({ meta: loaderData ? [{ title: loaderData.name }] : undefined })`: the breadcrumb is then the list and the record's name.
- No hooks, JSX components, fetching, or extra exports in route files.

## Module layout & imports

```
src/modules/Customers/
  api.ts        queryOptions / mutationOptions (only file calling HTTP client)
  schemas.ts    tableSearch + form schema + defaults
  constants.ts  labels, Badge colours
  types.ts
  Page.tsx      export function CustomersPage()
  components/CustomerForm/{CustomerForm.tsx, index.ts}
  modules/
    Create/Page.tsx   export function CustomerCreatePage()
    Detail/Page.tsx   export function CustomerDetailPage()
    Edit/Page.tsx     export function CustomerEditPage()
```

- Read route state in pages via `getRouteApi('/(app)/customers/')` (never import the route file).
- **Import direction (`ravand check` enforces this):** use `@/…` across modules and for shared `@/components`, `@/hooks`, `@/utils`; **inside one feature module (including nested `modules/<Sub>/`) always use relative paths (`./…`, `../…`), NEVER `@/modules/<Same>/…`**.
- `PageLayout` wraps a page; `TabLayout` wraps tab children (first tab must be the index route `$id/index.tsx`).

## Page width & record pages

| Page                                                 | `PageLayout` / `TabLayout` |
| ---------------------------------------------------- | -------------------------- |
| Data-heavy: list, dashboard, report, record          | default (`full`)           |
| Page-long form                                       | `width="wide"`             |
| Sparse standalone page: settings, search, short form | `width="narrow"`           |
| Chat, map, board: as tall as the screen              | `PageLayout fill`          |

- Never put custom `max-w-*` on page content (leaves it stuck to one side). Short create/edit forms (≤ ~6–8 fields) belong in `FormDialog` rather than a full page.
- Keep one width across all tabs of a `TabLayout`, and place shared notices in `children` above `<Outlet />`.
- **Record pages:** show each fact (especially status) **once** — edit status inline or in one control instead of repeating a status badge and a separate status card. Link any mentioned record that already has a page (`useCan`); never invent a page just to have a link target.

## Check & scaffold

After adding or renaming routes, always run:

1. `vite build` (regenerates `src/routeTree.gen.ts`)
2. `tsc --noEmit`
3. `pnpm exec ravand check` (or `npx ravand check`; deliberate exceptions: `// ravand-escape: <reason>` on the line above)

Scaffold a feature: `pnpm exec ravand add list form tabs Customers` (or `ravand_scaffold` with `appDir`). `dialog` is a short form over the list, `form` one with its own page. It reads the language and routing from the panel, and adds the permissions, code-based routes and mock data itself; do what is left under «Next».
