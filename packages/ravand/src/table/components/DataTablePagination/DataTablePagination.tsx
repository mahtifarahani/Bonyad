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
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
} from '@tabler/icons-react'

import { useRavandStrings } from '../../../app'
import { getTableSearch } from '../../search/useTableSearch/useTableSearch'
import { useTableContext } from '../../tableContexts'

/** A cursor list's neighbours, from the API. `prev: ''` means "the previous page is the first". */
export interface DataTableCursors {
  next?: string | null
  prev?: string | null
}

export interface DataTablePaginationProps {
  /** Cursor lists: the API's next / previous cursors. Offset lists leave it out. */
  cursors?: DataTableCursors
}

/**
 * The pager under a list (shadcn data-table recipe): rows per page, «صفحهٔ ۲ از ۷» with
 * first / previous / next / last for offset lists, and previous / next for cursor lists. The
 * buttons point the right way in RTL (next is on the left).
 *
 * @example
 * <table.DataTablePagination />
 * <table.DataTablePagination cursors={{ next: logs.data?.nextCursor, prev: logs.data?.prevCursor }} />
 */
export function DataTablePagination({ cursors }: DataTablePaginationProps) {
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
              onClick={() => search?.setCursor(cursors?.prev ?? undefined)}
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
              onClick={() => search?.setCursor(cursors?.next ?? undefined)}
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
