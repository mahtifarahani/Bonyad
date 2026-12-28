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

Recipes with the full files: `offset-list`, `cursor-list`, `bulk-and-row-actions`.

## 1. schemas.ts — the URL contract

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

Filter controls are generated from the schema: `z.string()` → text (or select when `.meta({ options })`
is set or `{ options }` is passed to `useTableSearch`), `z.enum` → select,
`z.array(z.enum)` / `z.array(z.string())` → multi-select, `z.boolean()` → yes/no select,
`z.number()` → number, `dateRange()` → locale-aware date range. Mark URL keys controlled outside the toolbar
(such as saved-view tabs) with `.meta({ hidden: true })` so the toolbar skips them and
«Clear filters» keeps them. A cursor list passes `pagination: 'cursor'`.

## 2. The route

```tsx
export const Route = createFileRoute('/(app)/orders/')({
  staticData: { title: 'سفارش‌ها', icon: IconPackage, menu: { order: 1 } },
  validateSearch: ordersSearch,
  search: { middlewares: tableSearchMiddlewares(ordersSearch) },
  component: OrdersPage,
})
```

## 3. api.ts — search → API params, in one place

```ts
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

## 4. Columns

```tsx
const col = createAppColumnHelper<Order>()
export const orderColumns = col.columns([
  selectColumn<Order>(),
  col.accessor('code', {
    header: 'کد', // plain string: DataTable adds DataTableColumnHeader automatically for fields in `sort`
    cell: ({ cell }) => <cell.LtrCell />,
  }),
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

Text that may be long (an address, a file's title) uses `<cell.TextCell truncate />` (or
`truncate="max-w-48"`) — or `<Truncate className="max-w-48">` from `@bonyad/ui/truncate` for custom
cells and links — which opens a `Tooltip` only when the text actually overflows
(`scrollWidth > clientWidth`).

The actions column uses `actionsColumn<Order>((order) => …)` as the last column, with `<RowAction label="…" />`
(one `label` drives both `Tooltip` and `aria-label`) and `ConfirmButton`'s `tooltip` prop for
destructive actions.

## 5. The page

```tsx
const route = getRouteApi('/(app)/orders/')

export function OrdersPage() {
  const search = route.useSearch()
  const orders = useQuery({
    ...ordersQuery(search),
    placeholderData: keepPreviousData,
  })
  const table = useAppTable({
    // Pass `{ options: { assignee: assigneeLabels } }` for server-loaded select/multi-select filters.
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

Cursor list: `<table.DataTablePagination cursors={{ next: data?.next, prev: data?.prev }} />`.
An in-memory table (a tab, a dialog): `useAppTable({ columns, data })` + `<table.DataTable />`.

`CreateButton` (`@bonyad/ravand/layouts`) is the "new" button of every list, also of cards, a tree or a
calendar: `C` presses it. For a dialog give it `onClick={() => void showModal(CreateOrderDialog)}`.

## Mistakes

- `useState` for filters/sort/page: the URL is the state.
- `z.enum(STATUS_LABELS)`: the labels become the values and the type is only `string`. Give it the list
  (`z.enum(STATUSES)`) and the record to `.meta({ options: STATUS_LABELS })`.
- Missing `tableSearchMiddlewares`: defaults get written into the URL.
- `table.getState()`: v9 uses `table.state`.
- Building the API URL in the page: it belongs in `api.ts`.
