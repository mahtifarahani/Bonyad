# Lists and tables

`@bonyad/ravand/table` pairs TanStack Table v9 (`createTableHook`) with TanStack Router search parameters and `@bonyad/ui` data-table components. Filters, sorting and pagination live in the URL so reloads, browser history and shared links preserve the exact list view.

## How a server list fits together

Every server-backed list follows one four-step flow:

1. **Declare the URL contract** in `schemas.ts` with `tableSearch(...)`.
2. **Validate and clean search params** on the route with `validateSearch` and `search: { middlewares: tableSearchMiddlewares(schema) }`.
3. **Map search params to API arguments** in `api.ts` using `queryOptions`.
4. **Bind the route to the table** in `Page.tsx` by spreading `useTableSearch(route, schema)` into `useAppTable(...)`.

Never store filters, sort order or page numbers in React `useState`.

## Define the URL schema with `tableSearch`

`tableSearch()` returns a Zod schema covering filters, sorting and pagination. Invalid query string values automatically fall back to defaults instead of breaking the route.

```ts
// src/modules/Orders/schemas.ts
import { dateRange, tableSearch } from '@bonyad/ravand/table'
import * as z from 'zod'

import { ORDER_STATUS_LABELS, ORDER_STATUSES } from './constants'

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

### Supported filter schemas

`table.DataTableToolbar` reads each filter's Zod type and `.meta({ label, options, placeholder })` to generate the matching control:

| Schema                              | Toolbar control                                                             | URL value                         |
| ----------------------------------- | --------------------------------------------------------------------------- | --------------------------------- |
| `z.string().optional()`             | Debounced text search input                                                 | `q=ORD-1001`                      |
| `z.enum([...]).optional()`          | Single-select dropdown (`options` maps values to labels)                    | `status=paid`                     |
| `z.array(z.enum([...])).optional()` | Faceted multi-select popover                                                | `status=["paid","pending"]`       |
| `z.boolean().optional()`            | Yes/no select                                                               | `active=true`                     |
| `z.number().optional()`             | `NumberInput`                                                               | `minTotal=500000`                 |
| `dateRange().optional()`            | `DateRangePicker` (locale calendar: Jalali in `fa-IR`, Gregorian otherwise) | `createdAt=2026-01-01~2026-01-31` |

`tableSearch` options:

- `filters`: map of URL key to Zod schema.
- `sort`: allowed sort field names (`sort=total` ascending, `sort=-total` descending).
- `defaultSort`: fallback sort string such as `'-createdAt'`.
- `pageSize`: default rows per page (default `20`).
- `pageSizes`: choices shown in the pagination selector (default `[10, 20, 50, 100]`).
- `pagination`: `'offset'` (default, 1-based `page`) or `'cursor'` (`cursor` string).

## Attach the schema to the route

Pass `ordersSearch` to `validateSearch` and register `tableSearchMiddlewares(ordersSearch)`. The middleware strips default values (`page=1`, default `pageSize` and `defaultSort`) so links stay short (`/orders` instead of `/orders?page=1&pageSize=10&sort=-createdAt`).

```ts
// src/routes/(app)/orders/index.tsx
import { tableSearchMiddlewares } from '@bonyad/ravand/table'
import { IconPackage } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'

import { OrdersPage } from '@/modules/Orders/Page'
import { ordersSearch } from '@/modules/Orders/schemas'

export const Route = createFileRoute('/(app)/orders/')({
  staticData: { title: 'سفارش‌ها', icon: IconPackage, menu: { order: 1 } },
  validateSearch: ordersSearch,
  search: { middlewares: tableSearchMiddlewares(ordersSearch) },
  component: OrdersPage,
})
```

## Map search state to your API

Keep query-string translation in `api.ts` so backend parameter names never leak into pages. Use `parseDateRange()` to split a `dateRange()` string into `{ from, to? }`:

```ts
// src/modules/Orders/api.ts
import { parseDateRange } from '@bonyad/ravand/table'
import { queryOptions } from '@tanstack/react-query'
import { request, toSearchParams } from '@/modules/API/client'

import type { OrdersSearch } from './schemas'
import type { Order } from './types'

export const ordersKeys = {
  all: ['orders'] as const,
  list: (search: OrdersSearch) => ['orders', 'list', search] as const,
}

export const ordersQuery = (search: OrdersSearch) =>
  queryOptions({
    queryKey: ordersKeys.list(search),
    queryFn: ({ signal }) => {
      const created = parseDateRange(search.createdAt)
      const [field, dir] = search.sort?.startsWith('-')
        ? [search.sort.slice(1), 'desc']
        : [search.sort, 'asc']
      return request<{ items: Order[]; total: number }>(
        `/api/orders?${toSearchParams({
          page: search.page,
          size: search.pageSize,
          sort: field && `${field}.${dir}`,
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

## Define columns and cells

Build columns with `createAppColumnHelper<T>()`, which exposes Ravand's pre-registered header and cell components:

```tsx
// src/modules/Orders/components/OrdersTable/columns.tsx
import { createAppColumnHelper, selectColumn } from '@bonyad/ravand/table'

import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '../../constants'
import type { Order } from '../../types'
import { OrderRowActions } from '../OrderRowActions/OrderRowActions'

const col = createAppColumnHelper<Order>()

export const orderColumns = col.columns([
  selectColumn<Order>(),
  col.accessor('code', {
    header: ({ header }) => <header.DataTableColumnHeader title="کد" />,
    cell: ({ cell }) => <cell.LtrCell />,
    meta: { label: 'کد' },
  }),
  col.accessor('customer', {
    header: 'مشتری',
    cell: ({ cell }) => <cell.TextCell />,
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
    header: ({ header }) => <header.DataTableColumnHeader title="مبلغ" />,
    cell: ({ cell }) => <cell.MoneyCell />,
    meta: { label: 'مبلغ' },
  }),
  col.accessor('createdAt', {
    header: ({ header }) => <header.DataTableColumnHeader title="تاریخ ثبت" />,
    cell: ({ cell }) => <cell.DateCell />,
    meta: { label: 'تاریخ ثبت' },
  }),
  col.display({
    id: 'actions',
    header: () => <span className="sr-only">عملیات</span>,
    enableHiding: false,
    cell: ({ row }) => <OrderRowActions order={row.original} />,
  }),
])
```

Column details:

- `header.DataTableColumnHeader` shows an ascending/descending/hide menu only when the column ID is listed in `tableSearch`'s `sort` array (or on any sortable column in an in-memory table). Add `meta: { label: '...' }` on columns with JSX headers so the column-visibility menu displays a readable name.
- A display column with `id: 'actions'` automatically sticks to the inline end while horizontally scrolling.
- `selectColumn<T>()` adds page-level and per-row selection checkboxes. Because `useAppTable` uses `row.id` as the default `getRowId`, selections survive pagination changes.

Built-in cell components (all render `—` for `null`, `undefined` or `''`):

| Cell               | Renders                                                                      | Extra props                                                                                                                                                  |
| ------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `cell.TextCell`    | Plain string                                                                 | —                                                                                                                                                            |
| `cell.LtrCell`     | Left-to-right text inside RTL (codes, emails, phones)                        | `digits`                                                                                                                                                     |
| `cell.NumberCell`  | Locale digits with grouping (`tabular-nums`)                                 | `options?: Intl.NumberFormatOptions`                                                                                                                         |
| `cell.MoneyCell`   | Formatted money for `locale` and `currency` (`$1,250.00`, `۱٬۲۵۰٬۰۰۰ تومان`) | `unit?: string`, `currency?: string`                                                                                                                         |
| `cell.DateCell`    | Locale date (`Dec 1, 2026`, `۱۰ آذر ۱۴۰۵`)                                   | `withTime?: boolean`                                                                                                                                         |
| `cell.StatusCell`  | `@bonyad/ui/badge` with mapped label, color and variant                      | `labels`, `colors?` (`success` \| `warning` \| `info` \| `destructive` \| `secondary`), `variants?` (`default` \| `secondary` \| `destructive` \| `outline`) |
| `cell.BooleanCell` | Check/X icon with screen-reader text                                         | `yes?`, `no?`                                                                                                                                                |

## Render the list page

Spread `useTableSearch(route, schema)` into `useAppTable`. Pass `placeholderData: keepPreviousData` on `useQuery` so previous rows stay visible with a corner spinner while the next page or filter loads.

```tsx
// src/modules/Orders/Page.tsx
import { showModal } from '@bonyad/ravand/dialog'
import { CreateButton, PageLayout } from '@bonyad/ravand/layouts'
import { useCan } from '@bonyad/ravand/router'
import { useAppTable, useTableSearch } from '@bonyad/ravand/table'
import { Button } from '@bonyad/ui/button'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi, Link } from '@tanstack/react-router'

import { ordersQuery } from './api'
import { BulkDeleteButton } from './components/BulkDeleteButton'
import { CreateOrderDialog } from './components/CreateOrderDialog'
import { orderColumns } from './components/OrdersTable'
import { ordersSearch } from './schemas'
import type { Order } from './types'

const route = getRouteApi('/(app)/orders/')

export function OrdersPage() {
  const can = useCan()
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
      description="سفارش‌های ثبت‌شده در پنل."
      actions={
        <>
          {can('orders.write') && (
            <Button
              variant="outline"
              onClick={() => void showModal(CreateOrderDialog)}
            >
              ثبت سریع
            </Button>
          )}
          <CreateButton
            render={<Link to="/orders/new" />}
            permission="orders.write"
          >
            سفارش جدید
          </CreateButton>
        </>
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

### What each table part handles

- `useTableSearch`: reads `pagination` and `sorting` from the URL, navigates with `replace: true`, and resets to page 1 (or clears `cursor`) whenever a filter, sort or page size changes.
- `table.DataTableToolbar`: renders controls for every filter in `tableSearch`, a clear-filters button when any filter is active, optional inline-end `actions`, and the column visibility menu (`viewOptions={false}` hides it). Pass a render function to replace generated controls while keeping clear-filters and column options:

```tsx
<table.DataTableToolbar actions={<ExportButton />}>
  {(bind) => (
    <Input
      aria-label="جستجو"
      value={String(bind('q').value ?? '')}
      onChange={(e) => bind('q').onValueChange(e.target.value)}
    />
  )}
</table.DataTableToolbar>
```

- `table.DataTable`: renders its own card. Place it directly inside `table.AppTable` without an extra `Card` or `bg-card` wrapper. It handles every query state automatically—skeleton rows while `isPending`, an error empty state with a retry button using `ErrorsAdapter.toMessage`, a filtered empty state with a clear-filters button, an unfiltered empty state (`emptyTitle` overrides the default message), and a dimmed refreshing overlay with a spinner when `isFetching && !isPending`.
- `table.DataTableSelectionBar`: appears only when rows are selected via `selectColumn()`, displays the selection count and a clear button, and passes `(rows, clear)` to your bulk action buttons.

See the [offset list recipe](/docs/recipes/offset-list) and [bulk and row actions recipe](/docs/recipes/bulk-and-row-actions).

## Cursor pagination

For append-only feeds or large tables without a total row count, set `pagination: 'cursor'` in `tableSearch`. The URL uses `cursor` instead of `page`:

```ts
// src/modules/Logs/schemas.ts
import { tableSearch } from '@bonyad/ravand/table'
import * as z from 'zod'

export const LOG_LEVEL_LABELS = {
  info: 'اطلاع',
  warn: 'هشدار',
  error: 'خطا',
} as const

export const logsSearch = tableSearch({
  filters: {
    level: z
      .enum(['info', 'warn', 'error'])
      .optional()
      .meta({ label: 'سطح', options: LOG_LEVEL_LABELS }),
  },
  pagination: 'cursor',
  pageSize: 20,
})
```

On the page, omit `rowCount` and pass the API's cursors to `table.DataTablePagination`:

```tsx
// src/modules/Logs/Page.tsx
const table = useAppTable({
  ...useTableSearch(route, logsSearch),
  columns: logColumns,
  data: logs.data?.items ?? [],
})

return (
  <PageLayout description="رویدادهای سیستم، جدیدترین اول.">
    <table.AppTable>
      <div className="flex flex-col gap-4">
        <table.DataTableToolbar viewOptions={false} />
        <table.DataTable query={logs} />
        <table.DataTablePagination
          cursors={{
            next: logs.data?.nextCursor,
            prev: logs.data?.prevCursor,
          }}
        />
      </div>
    </table.AppTable>
  </PageLayout>
)
```

Pass `prev: ''` when the previous page is the first page (which clears `?cursor` from the URL), and `null` or `undefined` to disable the button. See the [cursor list recipe](/docs/recipes/cursor-list).

`next` and `prev` also take a function, for an API without a previous cursor, where the page keeps the cursors it has passed:

```tsx
<table.DataTablePagination
  cursors={{
    next: nextCursor ? () => openNext(nextCursor) : null,
    prev: visited.length ? openPrevious : null,
  }}
/>
```

For a list that grows, pass the `useInfiniteQuery` result as `loadMore`. One "Load more" button then replaces the pages and the page size:

```tsx
const logs = useInfiniteQuery(logsQuery(search))
// data: logs.data?.pages.flatMap((page) => page.items) ?? []

<table.DataTablePagination loadMore={logs} />
```

## Row actions and bulk actions

Pair `OrderRowActions` and `DataTableSelectionBar` with `ConfirmButton` from `@bonyad/ravand/dialog` for destructive operations:

```tsx
// src/modules/Orders/components/OrderRowActions/OrderRowActions.tsx
import { ConfirmButton } from '@bonyad/ravand/dialog'
import { useCan } from '@bonyad/ravand/router'
import { buttonVariants } from '@bonyad/ui/button'
import { IconEye, IconTrash } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { removeOrder } from '../../api'

export function OrderRowActions({ order }: { order: Order }) {
  const can = useCan()
  const remove = useMutation(removeOrder())

  return (
    <div className="flex justify-end gap-1">
      <Link
        to="/orders/$id"
        params={{ id: order.id }}
        className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
        aria-label={`مشاهدهٔ ${order.code}`}
      >
        <IconEye />
      </Link>
      {can('orders.write') && (
        <ConfirmButton
          variant="ghost"
          size="icon-sm"
          aria-label={`حذف ${order.code}`}
          title="حذف سفارش"
          description={`سفارش ${order.code} حذف شود؟ این کار برگشت‌پذیر نیست.`}
          confirmLabel="حذف"
          confirmVariant="destructive"
          onConfirm={() => remove.mutateAsync(order.id)}
        >
          <IconTrash />
        </ConfirmButton>
      )}
    </div>
  )
}
```

For bulk actions, call `clear()` (passed as the second argument of `DataTableSelectionBar`) after the mutation resolves so the bar closes once the rows are deleted.

## In-memory tables and custom cells

For small tables inside a detail tab or dialog that do not need URL state or pagination, call `useAppTable({ columns, data })` directly:

```tsx
const table = useAppTable({ columns: itemColumns, data: order.items })

return (
  <table.AppTable>
    <table.DataTable emptyTitle="این سفارش قلمی ندارد" />
  </table.AppTable>
)
```

To register project-specific cells or headers, extend `ravandTableOptions` with TanStack Table v9's `createTableHook` in `src/modules/Panel/table.ts`:

```ts
import { ravandTableOptions } from '@bonyad/ravand/table'
import { createTableHook } from '@tanstack/react-table'
import { PhoneCell } from './cells/PhoneCell'

export const { useAppTable, createAppColumnHelper } = createTableHook({
  ...ravandTableOptions,
  cellComponents: { ...ravandTableOptions.cellComponents, PhoneCell },
})
```

Note that `@bonyad/ravand` targets TanStack Table v9, where table state is read via `table.state` rather than `table.getState()`. See the [Table API reference](/docs/ravand/table) for all exports.
