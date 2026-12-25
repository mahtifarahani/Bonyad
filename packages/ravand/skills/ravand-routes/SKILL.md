---
name: ravand-routes
description: >-
  Ravand route files and modules: thin file routes with staticData (title, icon, permission, menu,
  tab), the module folder layout, page naming (<Feature><Role>Page in <Role>Page.tsx), layout routes
  (__layout.tsx), PageLayout and TabLayout, and the ravand check rules. Use when adding a page,
  a section, a tab or a menu entry.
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

## A route file holds only route options

```tsx
// src/routes/(app)/orders/index.tsx
export const Route = createFileRoute('/(app)/orders/')({
  staticData: { title: 'سفارش‌ها', icon: IconPackage, menu: { order: 1 } },
  validateSearch: ordersSearch,
  search: { middlewares: tableSearchMiddlewares(ordersSearch) },
  component: OrdersListPage,
})
```

- `staticData.title`: page title, breadcrumb, menu and tab label.
- `staticData.description`: the text under the title in `PageLayout` / `TabLayout`.
- `staticData.menu: { order, bottom?, shortTitle? }` + `icon`: a sidebar entry (`useMenu`); when `MainLayout` enables `bottomNavigation`, routes with `bottom: true` are pinned to the mobile bottom bar (or the first items fill the bar with a "More" overflow button opening the whole menu in a bottom drawer). `shortTitle` is the label there when the title is long («مدیریت مرسولات» → «مرسولات»).
- `staticData.permission`: checked by `guard()`; hidden from the menu and tabs without it. A list needs all of them.
- `staticData.tab: { order }` on a child route: a tab of the parent's `TabLayout`.
- `staticData.hotkey: ['G', 'O']`: a shortcut that opens the route (`MainLayout` registers it; a
  tab's key works while its parent page is open).
- A folder's `__layout.tsx` is its layout route (title for breadcrumbs, a section-wide permission).
- `loader` prefetches with `context.queryClient.ensureQueryData(xQuery(params.id))`.

No hooks, no JSX components, no fetching and no other exports in route files.

## The module

```
src/modules/Customers/
  api.ts        queryOptions / mutationOptions — the only file that calls the HTTP client
  schemas.ts    tableSearch + form schema + defaults
  constants.ts  labels, Badge colours
  types.ts
  ListPage.tsx      export function CustomersListPage()
  CreatePage.tsx    export function CustomerCreatePage()
  DetailPage.tsx    export function CustomerDetailPage()   (TabLayout)
  components/CustomerForm/CustomerForm.tsx
```

- Pages read route data with `getRouteApi('/(app)/customers/')` (no import of the route file).
- `PageLayout` (title from staticData, breadcrumbs, `actions`) wraps a page;
  `component: TabLayout` (title and description from its staticData; or
  `() => <TabLayout title={entityName} />`) is the parent route of tab children.
- Across modules: `@/modules/X/...`; inside a module: relative imports.

## Check

`pnpm ravand check` (or `ravand_check`) enforces: route-file contents, subpath-only package imports,
`@/` across modules, page names, `components/<Name>/<Name>.tsx`, the HTTP client only in `api.ts`.
Mark an intended exception with `// ravand-escape: <reason>` on the line above.

Scaffold a feature: `pnpm ravand add list form tabs Customers` (or `ravand_scaffold`).
