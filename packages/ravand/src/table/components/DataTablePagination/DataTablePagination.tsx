'use client'

import { useId } from 'react'

import { Button } from '@bonyad/ui/button'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@bonyad/ui/select'
import { Spinner } from '@bonyad/ui/spinner'
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
} from '@tabler/icons-react'

import { useRavandStrings } from '../../../app'
import { getTableSearch } from '../../search/useTableSearch/useTableSearch'
import { useTableContext } from '../../tableContexts'

/**
 * A cursor list's neighbours: the API's cursor, which goes to the URL's `cursor` (`prev: ''` means "the
 * previous page is the first"), or a function that opens the page your own way, e.g. when the API
 * has no previous cursor and the page keeps the ones it passed. The button of one left out is disabled.
 */
export interface DataTableCursors {
  next?: string | (() => void) | null
  prev?: string | (() => void) | null
}

/** What the "load more" button needs: a TanStack Query `useInfiniteQuery` result has it all. */
export interface DataTableLoadMore {
  hasNextPage: boolean
  isFetchingNextPage: boolean
  fetchNextPage: () => unknown
}

export interface DataTablePaginationProps {
  /** Cursor lists: the API's next / previous cursors. Offset lists leave it out. */
  cursors?: DataTableCursors
  /**
   * A list that grows: pass the `useInfiniteQuery` result, and one "load more" button replaces the
   * pages and the page size. The table's `data` is every page so far (`data.pages.flatMap(…)`).
   */
  loadMore?: DataTableLoadMore
}

/**
 * The pager under a list (shadcn data-table recipe): rows per page, «صفحهٔ ۲ از ۷» with
 * first / previous / next / last for offset lists, previous / next for cursor lists, and one "load
 * more" button for lists that grow. The buttons point the right way in RTL (next is on the left).
 *
 * @example
 * <table.DataTablePagination />
 * <table.DataTablePagination cursors={{ next: logs.data?.nextCursor, prev: logs.data?.prevCursor }} />
 *
 * @example
 * // The API has no previous cursor: the page keeps a stack of its own.
 * <table.DataTablePagination
 *   cursors={{ next: nextCursor ? () => push(nextCursor) : null, prev: stack.length ? pop : null }}
 * />
 *
 * @example
 * // const logs = useInfiniteQuery(logsQuery(search))
 * <table.DataTablePagination loadMore={logs} />
 */
export function DataTablePagination({
  cursors,
  loadMore,
}: DataTablePaginationProps) {
  const table = useTableContext()
  const t = useRavandStrings()
  const labelId = useId()
  const search = getTableSearch(table)
  const { pageSize } = table.state.pagination
  const pageSizes = search?.pageSizes ?? [10, 20, 50, 100]
  const selected = table.getSelectedRowModel().rows.length
  const isCursor = search?.pagination === 'cursor' || cursors !== undefined

  const setPageSize = (size: number) =>
    search ? search.setPageSize(size) : table.setPageSize(size)

  const open = (cursor: string | (() => void) | null | undefined) =>
    typeof cursor === 'function'
      ? cursor()
      : search?.setCursor(cursor ?? undefined)

  if (loadMore)
    return (
      <div
        data-slot="data-table-pagination"
        className="flex flex-col items-center gap-2 px-1 text-sm"
      >
        {selected > 0 && (
          <div className="text-muted-foreground max-md:hidden">
            {t.rowsSelected(selected)}
          </div>
        )}
        {/* Disabled at the end, not removed, so the keyboard focus isn't lost with it. */}
        <Button
          variant="outline"
          size="sm"
          className="max-md:h-10"
          disabled={!loadMore.hasNextPage || loadMore.isFetchingNextPage}
          focusableWhenDisabled
          onClick={() => void loadMore.fetchNextPage()}
        >
          {loadMore.isFetchingNextPage && <Spinner data-icon="inline-start" />}
          {t.loadMore}
        </Button>
      </div>
    )

  return (
    <div
      data-slot="data-table-pagination"
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-1 text-sm"
    >
      <div className="text-muted-foreground max-md:hidden">
        {selected > 0 && t.rowsSelected(selected)}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 max-md:w-full md:gap-x-6">
        <div className="flex items-center gap-2">
          <span id={labelId} className="font-medium max-md:sr-only">
            {t.rowsPerPage}
          </span>
          <Select
            items={pageSizes.map((size) => ({
              value: size,
              label: t.formatNumber(size, { useGrouping: false }),
            }))}
            value={pageSize}
            onValueChange={(size) => setPageSize(Number(size))}
          >
            <SelectTrigger
              size="sm"
              className="w-20 max-md:data-[size=sm]:h-10"
              aria-labelledby={labelId}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {pageSizes.map((size) => (
                  <SelectItem key={size} value={size}>
                    {t.formatNumber(size, { useGrouping: false })}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        {isCursor ? (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="max-md:h-10"
              disabled={cursors?.prev === null || cursors?.prev === undefined}
              onClick={() => open(cursors?.prev)}
            >
              <IconChevronLeft
                data-icon="inline-start"
                className="rtl:rotate-180"
              />
              {t.previous}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="max-md:h-10"
              disabled={!cursors?.next}
              onClick={() => open(cursors?.next)}
            >
              {t.next}
              <IconChevronRight
                data-icon="inline-end"
                className="rtl:rotate-180"
              />
            </Button>
          </div>
        ) : (
          <>
            <div className="font-medium">
              {t.pageOf(
                table.state.pagination.pageIndex + 1,
                Math.max(table.getPageCount(), 1),
              )}
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon-sm"
                className="max-md:hidden"
                aria-label={t.firstPage}
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.setPageIndex(0)}
              >
                <IconChevronsLeft className="rtl:rotate-180" />
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                className="max-md:size-10"
                aria-label={t.previousPage}
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
              >
                <IconChevronLeft className="rtl:rotate-180" />
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                className="max-md:size-10"
                aria-label={t.nextPage}
                disabled={!table.getCanNextPage()}
                onClick={() => table.nextPage()}
              >
                <IconChevronRight className="rtl:rotate-180" />
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                className="max-md:hidden"
                aria-label={t.lastPage}
                disabled={!table.getCanNextPage()}
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              >
                <IconChevronsRight className="rtl:rotate-180" />
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
