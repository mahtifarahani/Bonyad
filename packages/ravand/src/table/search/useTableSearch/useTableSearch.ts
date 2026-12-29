'use client'

import { useMatch, useRouter } from '@tanstack/react-router'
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
  type FilterDef,
  getTableSearchDef,
  type TableSearchDef,
} from '../tableSearch/tableSearch'

/**
 * Extra runtime options for `useTableSearch`.
 *
 * @example
 * useTableSearch(route, ordersSearch, { options: { assignee: assigneeLabels } })
 */
export interface UseTableSearchOptions {
  /**
   * Filter options loaded at render time (e.g. from `useQuery`), keyed by filter key:
   * `value → label`. Turns a `z.string()` filter into a select and populates `z.array(z.string())`
   * multi-selects. Pass `undefined` while loading so URL values stay intact until options arrive.
   */
  options?: Record<string, Record<string, string> | undefined>
}

/** The part of a route (or `getRouteApi(…)`) `useTableSearch` uses. */
export interface TableSearchRoute {
  useSearch: () => unknown
  // `never`: accepts any route's own, strongly typed `navigate`.
  useNavigate: () => (options: never) => unknown
}

type Navigate = (options: {
  search: (previous: Record<string, unknown>) => Record<string, unknown>
  replace?: boolean
  resetScroll?: boolean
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

function applyDynamicOptions(
  filters: FilterDef[],
  dynamicOptions:
    | Record<string, Record<string, string> | undefined>
    | undefined,
): FilterDef[] {
  if (!dynamicOptions) return filters
  return filters.map((filter) => {
    if (!(filter.key in dynamicOptions)) return filter
    const options = dynamicOptions[filter.key]
    if (filter.kind === 'text')
      return { ...filter, kind: 'select', options: options ?? {} }
    if (filter.kind === 'select' || filter.kind === 'multiSelect')
      return { ...filter, options: options ?? filter.options ?? {} }
    return filter
  })
}

/**
 * Wires a list's URL (made by `tableSearch`) to TanStack Table: controlled `pagination` and
 * `sorting` read from the URL, and change handlers that navigate. A filter or sort change goes
 * back to the first page, and list edits replace the history entry instead of adding one. Spread
 * the result into `useAppTable`; the filter bar and pagination read it from `meta.ravand`.
 * Pass `{ options }` for select / multi-select filters whose choices load from the server.
 *
 * @example
 * const route = getRouteApi('/(app)/orders/')
 * const search = route.useSearch()
 * const orders = useQuery({ ...ordersQuery(search), placeholderData: keepPreviousData })
 * const table = useAppTable({
 *   ...useTableSearch(route, ordersSearch, { options: { assignee: assigneeLabels } }),
 *   columns: orderColumns,
 *   data: orders.data?.items ?? [],
 *   rowCount: orders.data?.total,
 * })
 */
export function useTableSearch(
  route: TableSearchRoute,
  schema: z.ZodType,
  options?: UseTableSearchOptions,
) {
  const def = getTableSearchDef(schema)
  const filters = applyDynamicOptions(def.filters, options?.options)
  const visibleFilters = filters.filter((filter) => !filter.hidden)
  const search = route.useSearch() as Record<string, unknown>
  const navigate = route.useNavigate() as Navigate

  const router = useRouter()
  const routeId = useMatch({ strict: false, select: (match) => match.routeId })

  const update = (patch: Record<string, unknown>, resetPage: boolean) => {
    // A search box reports its text after a pause, or as it unmounts. When the user has already
    // left for another page, writing the list's URL would bring them back.
    const [matchedRoutes] = router.getMatchedRoutes(
      router.latestLocation.pathname,
    )
    if (!matchedRoutes.some((matched) => matched.id === routeId)) return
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
      // The same list with other rows: keep the page where the user scrolled it.
      resetScroll: false,
    })
  }

  const pagination: PaginationState = {
    pageIndex: def.pagination === 'offset' ? Number(search.page ?? 1) - 1 : 0,
    pageSize: Number(search.pageSize ?? def.pageSize),
  }
  const sorting = sortingFrom(search.sort)

  const controller: TableSearchController = {
    ...def,
    filters,
    search,
    setFilter: (key, value) =>
      update({ [key]: isEmpty(value) ? undefined : value }, true),
    clearFilters: () =>
      update(
        Object.fromEntries(visibleFilters.map(({ key }) => [key, undefined])),
        true,
      ),
    hasFilters: visibleFilters.some(({ key }) => !isEmpty(search[key])),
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
