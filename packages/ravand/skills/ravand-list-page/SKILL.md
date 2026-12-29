---
name: ravand-list-page
description: >-
  Build a Ravand list page: the URL contract with tableSearch (filters with .meta(), sort, paging,
  offset or cursor), validateSearch + tableSearchMiddlewares, useTableSearch + useAppTable, columns
  with createAppColumnHelper and the cells, DataTableToolbar/DataTable/DataTablePagination, row
  actions and bulk actions. Use for any table of server data.
metadata:
  type: core
  library: '@bonyad/ravand'
  library_version: '1.x'
requires:
  - ravand-routes
  - '@tanstack/router-core#search-params'
  - '@tanstack/react-table#table-state'
sources:
  - bonyad:apps/demo/src/modules/Orders
  - bonyad:apps/demo/src/modules/Logs
---

# List page

Recipes: `offset-list`, `cursor-list`, `bulk-and-row-actions`, `saved-views`, `csv-export`, `record-history`, and `real-api` for a real backend (`dist/docs/recipes/`). Search text goes through `normalizeSearchText` (`@bonyad/ui/lib/locale`), so «ي» finds «ی».

## 1. schemas.ts — URL contract

```ts
export const ordersSearch = tableSearch({
  filters: {
    q: z
      .string()
      .optional()
      .meta({ label: 'جستجو', placeholder: 'کد یا نام مشتری' }),
    status: z
      .array(z.enum(ORDER_STATUSES))
      .optional()
      .meta({ label: 'وضعیت', options: ORDER_STATUS_LABELS }),
    createdAt: dateRange().optional().meta({ label: 'تاریخ ثبت' }),
  },
  sort: ['code', 'total', 'createdAt'],
  defaultSort: '-createdAt',
  pageSize: 10,
})
export type OrdersSearch = z.infer<typeof ordersSearch>
```

Controls come from the schema: `z.string()` → text (or select with `.meta({ options })` / `useTableSearch(..., { options })`), `z.enum` → select, `z.array(…)` → multi-select, `z.boolean()` → yes/no, `z.number()` → number, `dateRange()` → date range. Use `.meta({ hidden: true })` for non-toolbar params (e.g. view tabs). Cursor lists pass `pagination: 'cursor'`.

## 2. Route & api.ts

```tsx
// route: src/routes/(app)/orders/index.tsx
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

// api.ts — map URL search → API params in one place
export const ordersQuery = (search: OrdersSearch) =>
  queryOptions({
    queryKey: ['orders', 'list', search],
    queryFn: ({ signal }) => {
      const created = parseDateRange(search.createdAt)
      return request<{ items: Order[]; total: number }>(
        `/api/orders?${toSearchParams({
          page: search.page,
          size: search.pageSize,
          q: search.q,
          status: search.status?.join(','),
          created_from: created?.from,
          created_to: created?.to,
        })}`,
        { signal },
      )
    },
  })
```

## 3. Columns & phone cards

```tsx
const col = createAppColumnHelper<Order>()
export const orderColumns = col.columns([
  selectColumn<Order>(),
  col.accessor('code', {
    header: 'کد', // plain string: DataTable adds sort menu for fields in tableSearch.sort
    cell: ({ row }) => (
      <Link
        to="/orders/$id"
        params={{ id: row.original.id }}
        dir="ltr"
        className="font-medium underline-offset-4 hover:underline"
      >
        {row.original.code}
      </Link>
    ),
    meta: { card: 'title' },
  }),
  col.accessor('customer', {
    header: 'مشتری',
    cell: ({ cell }) => <cell.TextCell truncate />,
    meta: { card: 'subtitle' },
  }),
  col.accessor('status', {
    header: 'وضعیت',
    cell: ({ cell }) => (
      <cell.StatusCell
        labels={ORDER_STATUS_LABELS}
        colors={ORDER_STATUS_COLORS}
      />
    ),
    meta: { card: 'badge' },
  }),
  col.accessor('total', {
    header: 'مبلغ',
    cell: ({ cell }) => <cell.MoneyCell />,
  }),
  col.accessor('createdAt', {
    header: 'تاریخ ثبت',
    cell: ({ cell }) => <cell.DateCell />,
  }),
  actionsColumn<Order>((order) => <OrderRowActions order={order} />),
])
```

Cells: `TextCell`, `NumberCell`, `MoneyCell`, `DateCell`, `StatusCell`, `BooleanCell`, `LtrCell` (codes, emails; phones and national IDs: `<cell.LtrCell digits />`).

- **Phone cards & column `meta`:** always set `meta: { card: 'title' | 'subtitle' | 'badge' }` on the name (a code only when the row has no name), secondary (e.g. email/customer), and status columns so phone cards group cleanly without orphan cells. Use `meta.align: 'end'` for numeric/money columns, `meta.hideBelow` (`'md' | 'lg' | 'xl'`) only on secondary columns (never the sorted or primary column), and `meta.cardFullWidth: true` for wide phone-card values.
- **Keep rows single-line & unclipped:** show ~5–7 columns on desktop so the last column never clips behind `actionsColumn`; cap long text with `<cell.TextCell truncate />` or `<Truncate className="max-w-48">` (`@bonyad/ui/truncate`), and keep tag lists to one line (show 2–3 badges + `+N`, never wrapping stacks).
- **Direct record links, no eye-icon clutter:** link the record's name/code directly instead of adding an eye-icon "View" column. Omit `actionsColumn` when there are no other row actions; otherwise use `actionsColumn` + `<RowAction label="…" />` and `ConfirmButton`'s `tooltip` prop.

## 4. The page

```tsx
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
    <PageLayout
      actions={
        <CreateButton
          render={<Link to="/orders/new" />}
          permission="orders.write"
        >
          سفارش جدید
        </CreateButton>
      }
    >
      <table.AppTable>
        <div className="flex flex-col gap-4">
          <table.DataTableToolbar />
          <table.DataTableSelectionBar>
            {(rows: Order[], clear) => (
              <BulkDeleteButton orders={rows} onDone={clear} />
            )}
          </table.DataTableSelectionBar>
          <table.DataTable query={orders} />
          <table.DataTablePagination />
        </div>
      </table.AppTable>
    </PageLayout>
  )
}
```

Cursor list: `<table.DataTablePagination cursors={{ next, prev }} />` (each the API's cursor, or a function when the page keeps its own). Growing list: `loadMore={query}` with the `useInfiniteQuery` result. In-memory table: `useAppTable({ columns, data })` + `<table.DataTable />`.

`CreateButton` (`@bonyad/ravand/layouts`) is the "new" button of every list, also of cards, a tree or a calendar: `C` presses it. For a short form in a dialog give it `onClick={() => void showModal(CreateOrderDialog)}`.

## Mistakes

- `useState` for filters/sort/page (URL is the state) or missing `tableSearchMiddlewares`.
- `z.enum(STATUS_LABELS)`: the labels become the values. Give it the list (`z.enum(STATUSES)`) and the record to `.meta({ options: STATUS_LABELS })`.
- `table.getState()` (TanStack Table v9 uses `table.state`).
- Building API URLs in `Page.tsx` (belongs in `api.ts`).
- Omitting `meta.card`, adding an eye-icon column when the name could link, or stacking wrapping badges inside table cells.
