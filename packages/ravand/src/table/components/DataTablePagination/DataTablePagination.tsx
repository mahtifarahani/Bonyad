import { useId } from 'react'

import { Button } from '@bonyad/ui/button'
import { toPersianDigits } from '@bonyad/ui/lib/persian'
import {
  Select,
  SelectContent,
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
      className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-1 text-sm"
    >
      <div className="text-muted-foreground">
        {selected > 0 && `${toPersianDigits(selected)} ردیف انتخاب شده`}
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <div className="flex items-center gap-2">
          <span id={labelId} className="font-medium">
            ردیف در صفحه
          </span>
          <Select
            items={pageSizes.map((size) => ({
              value: size,
              label: toPersianDigits(size),
            }))}
            value={pageSize}
            onValueChange={(size) => setPageSize(Number(size))}
          >
            <SelectTrigger size="sm" className="w-20" aria-labelledby={labelId}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pageSizes.map((size) => (
                <SelectItem key={size} value={size}>
                  {toPersianDigits(size)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {isCursor ? (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={cursors?.prev === null || cursors?.prev === undefined}
              onClick={() => search?.setCursor(cursors?.prev ?? undefined)}
            >
              <IconChevronLeft
                data-icon="inline-start"
                className="rtl:rotate-180"
              />
              قبلی
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!cursors?.next}
              onClick={() => search?.setCursor(cursors?.next ?? undefined)}
            >
              بعدی
              <IconChevronRight
                data-icon="inline-end"
                className="rtl:rotate-180"
              />
            </Button>
          </div>
        ) : (
          <>
            <div className="font-medium">
              صفحهٔ {toPersianDigits(table.state.pagination.pageIndex + 1)} از{' '}
              {toPersianDigits(Math.max(table.getPageCount(), 1))}
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="صفحهٔ اول"
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.setPageIndex(0)}
              >
                <IconChevronsLeft className="rtl:rotate-180" />
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="صفحهٔ قبل"
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
              >
                <IconChevronLeft className="rtl:rotate-180" />
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="صفحهٔ بعد"
                disabled={!table.getCanNextPage()}
                onClick={() => table.nextPage()}
              >
                <IconChevronRight className="rtl:rotate-180" />
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                aria-label="صفحهٔ آخر"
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
