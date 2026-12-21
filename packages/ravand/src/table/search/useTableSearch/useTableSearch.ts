import type {
  PaginationState,
  SortingState,
  Table,
  TableFeatures,
  RowData,
  Updater,
} from '@tanstack/react-table'
import type * as z from 'zod'

import {
  getTableSearchDef,
  type TableSearchDef,
} from '../tableSearch/tableSearch'

/** The part of a route (or `getRouteApi(…)`) `useTableSearch` uses. */
export interface TableSearchRoute {
  useSearch: () => unknown
  // `never`: accepts any route's own, strongly typed `navigate`.
  useNavigate: () => (options: never) => unknown
}

type Navigate = (options: {
  search: (previous: Record<string, unknown>) => Record<string, unknown>
  replace?: boolean
}) => unknown

/** What the table components read from `meta.ravand`. */
export interface TableSearchController extends TableSearchDef {
  /** The validated search of the route. */
  search: Record<string, unknown>
  /** Sets one filter (`undefined`, `''` or `[]` clears it) and goes back to the first page. */
  setFilter: (key: string, value: unknown) => void
  /** Clears every filter and goes back to the first page. */
  clearFilters: () => void
  /** Whether any filter has a value. */
  hasFilters: boolean
  /** Cursor lists: goes to the page at `cursor` (`undefined` or `''` = the first page). */
  setCursor: (cursor: string | undefined) => void
  /** Sets the page size and goes back to the first page. */
  setPageSize: (size: number) => void
}

const isEmpty = (value: unknown) =>
  value === undefined ||
  value === null ||
  value === '' ||
  (Array.isArray(value) && value.length === 0)

const resolve = <T>(updater: Updater<T>, current: T): T =>
  typeof updater === 'function' ? (updater as (old: T) => T)(current) : updater

/** Drops values equal to their defaults, so URLs stay short: `/orders` instead of `?page=1&…`. */
function clean(search: Record<string, unknown>, def: TableSearchDef) {
  return Object.fromEntries(
    Object.entries(search).filter(([key, value]) => {
      if (isEmpty(value)) return false
      if (key === 'page') return value !== 1
      if (key === 'pageSize') return value !== def.pageSize
      if (key === 'sort') return value !== def.defaultSort
      return true
    }),
  )
}

const sortingFrom = (sort: unknown): SortingState =>
  typeof sort === 'string' && sort
    ? [{ id: sort.replace(/^-/, ''), desc: sort.startsWith('-') }]
    : []

/**
 * Wires a list's URL (made by `tableSearch`) to TanStack Table: controlled `pagination` and
 * `sorting` read from the URL, and change handlers that navigate. A filter or sort change goes
 * back to the first page, and list edits replace the history entry instead of adding one. Spread
 * the result into `useAppTable`; the filter bar and pagination read it from `meta.ravand`.
 *
 * @example
 * const route = getRouteApi('/(app)/orders/')
 * const search = route.useSearch()
 * const orders = useQuery({ ...ordersQuery(search), placeholderData: keepPreviousData })
 * const table = useAppTable({
 *   ...useTableSearch(route, ordersSearch),
 *   columns: orderColumns,
 *   data: orders.data?.items ?? [],
 *   rowCount: orders.data?.total,
 * })
 */
export function useTableSearch(route: TableSearchRoute, schema: z.ZodType) {
  const def = getTableSearchDef(schema)
  const search = route.useSearch() as Record<string, unknown>
  const navigate = route.useNavigate() as Navigate

  const update = (patch: Record<string, unknown>, resetPage: boolean) =>
    void navigate({
      search: (previous) =>
        clean(
          {
            ...previous,
            ...patch,
            ...(resetPage && { page: undefined, cursor: undefined }),
          },
          def,
        ),
      replace: true,
    })

  const pagination: PaginationState = {
    pageIndex: def.pagination === 'offset' ? Number(search.page ?? 1) - 1 : 0,
    pageSize: Number(search.pageSize ?? def.pageSize),
  }
  const sorting = sortingFrom(search.sort)

  const controller: TableSearchController = {
    ...def,
    search,
    setFilter: (key, value) =>
      update({ [key]: isEmpty(value) ? undefined : value }, true),
    clearFilters: () =>
      update(
        Object.fromEntries(def.filters.map(({ key }) => [key, undefined])),
        true,
      ),
    hasFilters: def.filters.some(({ key }) => !isEmpty(search[key])),
    setCursor: (cursor) => update({ cursor: cursor || undefined }, false),
    setPageSize: (size) => update({ pageSize: size }, true),
  }

  return {
    state: { pagination, sorting },
    onPaginationChange: (updater: Updater<PaginationState>) => {
      const next = resolve(updater, pagination)
      if (next.pageSize !== pagination.pageSize)
        controller.setPageSize(next.pageSize)
      else update({ page: next.pageIndex + 1 }, false)
    },
    onSortingChange: (updater: Updater<SortingState>) => {
      const [first] = resolve(updater, sorting)
      update(
        {
          sort: first ? `${first.desc ? '-' : ''}${first.id}` : def.defaultSort,
        },
        true,
      )
    },
    manualPagination: true,
    manualSorting: true,
    meta: { ravand: controller },
  }
}

/**
 * The list's search controller from `meta.ravand`, or `undefined` for a table without
 * `useTableSearch` (an in-memory table). Used by Ravand's table components.
 */
export function getTableSearch<
  TFeatures extends TableFeatures,
  TData extends RowData,
>(table: Table<TFeatures, TData>): TableSearchController | undefined {
  return (table.options.meta as { ravand?: TableSearchController } | undefined)
    ?.ravand
}
