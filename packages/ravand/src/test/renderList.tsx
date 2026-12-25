import type { ReactNode } from 'react'

import {
  keepPreviousData,
  QueryClient,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { render } from '@testing-library/react'
import type { RowData } from '@tanstack/react-table'
import type * as z from 'zod'

import { RavandProvider } from '../app'
import type {
  DataTableCursors,
  DataTableLayout,
  DataTableProps,
  DataTableToolbarProps,
  UseTableSearchOptions,
} from '../table'
import { tableSearchMiddlewares, useAppTable, useTableSearch } from '../table'

export interface ListPage<TRow> {
  items: TRow[]
  total?: number
  cursors?: DataTableCursors
}

interface RenderListOptions<TRow extends RowData> {
  search: z.ZodType
  // oxlint-disable-next-line typescript/no-explicit-any -- any column helper output
  columns: any[]
  /** The fake API: gets the validated search, returns one page. */
  fetch: (
    search: Record<string, unknown>,
  ) => Promise<ListPage<TRow>> | ListPage<TRow>
  /** Start URL, e.g. `/list?page=2`. @default '/list' */
  url?: string
  /** Rendered in the selection bar for the selected rows. */
  bulk?: (rows: TRow[], clear: () => void) => ReactNode
  /** Passed to `DataTable` (`'auto' | 'table' | 'cards'`). */
  layout?: DataTableLayout
  /** Passed to `DataTable` for custom card content. */
  renderCard?: DataTableProps['renderCard']
  /** The panel's language, passed to `RavandProvider`. @default 'fa-IR' */
  locale?: string
  /** Runtime options passed to `useTableSearch` (e.g. dynamic filter options). */
  searchOptions?: UseTableSearchOptions
  /** Passed as `children` to `DataTableToolbar`. */
  toolbar?: DataTableToolbarProps['children']
}

/** A real list page (router, query, `useAppTable` + `useTableSearch`) over a fake API. */
export function renderList<TRow extends RowData>({
  search,
  columns,
  fetch,
  url = '/list',
  bulk,
  layout,
  renderCard,
  locale = 'fa-IR',
  searchOptions,
  toolbar,
}: RenderListOptions<TRow>) {
  const root = createRootRoute({
    component: () => (
      <RavandProvider locale={locale}>
        <Outlet />
      </RavandProvider>
    ),
  })
  const list = createRoute({
    getParentRoute: () => root,
    path: '/list',
    validateSearch: search,
    search: { middlewares: tableSearchMiddlewares(search) },
    component: function List() {
      const values = list.useSearch() as Record<string, unknown>
      const query = useQuery({
        queryKey: ['list', values],
        queryFn: () => fetch(values),
        placeholderData: keepPreviousData,
      })
      const table = useAppTable({
        ...useTableSearch(list, search, searchOptions),
        columns,
        data: query.data?.items ?? [],
        rowCount: query.data?.total,
      })
      return (
        <table.AppTable>
          <table.DataTableToolbar>{toolbar}</table.DataTableToolbar>
          {bulk && (
            <table.DataTableSelectionBar>{bulk}</table.DataTableSelectionBar>
          )}
          <table.DataTable
            query={query}
            layout={layout}
            renderCard={renderCard}
          />
          <table.DataTablePagination cursors={query.data?.cursors} />
        </table.AppTable>
      )
    },
  })
  const detail = createRoute({
    getParentRoute: () => root,
    path: '/list/$id',
    component: () => <p>صفحهٔ جزئیات</p>,
  })
  const router = createRouter({
    routeTree: root.addChildren([list, detail]),
    history: createMemoryHistory({ initialEntries: [url] }),
  })
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const view = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return {
    ...view,
    router,
    /** The current URL search, e.g. `{ page: 2, status: 'paid' }`. */
    search: () => router.state.location.search as Record<string, unknown>,
  }
}
