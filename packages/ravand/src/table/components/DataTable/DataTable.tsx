import { Button } from '@bonyad/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@bonyad/ui/empty'
import { Skeleton } from '@bonyad/ui/skeleton'
import { Spinner } from '@bonyad/ui/spinner'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@bonyad/ui/table'
import {
  IconAlertTriangle,
  IconFilterOff,
  IconInbox,
} from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { useErrors } from '../../../app'
import { getTableSearch } from '../../search/useTableSearch/useTableSearch'
import { useTableContext } from '../../tableContexts'

/** The part of a TanStack Query result `DataTable` reads. */
export interface DataTableQuery {
  isPending: boolean
  isError: boolean
  isFetching: boolean
  error: unknown
  refetch: () => unknown
}

export interface DataTableProps {
  /** The list's query: drives the loading, error and refreshing states. */
  query?: DataTableQuery
  /** Shown when the list is empty and no filter is set. @default «موردی وجود ندارد» */
  emptyTitle?: string
  className?: string
}

/**
 * `useAppTable` attaches `AppCell` / `AppHeader` to the table it puts in context; they provide
 * the cell/header context the registered cell and header components (`cell.MoneyCell`) read.
 */
type Rendered = { FlexRender: () => React.ReactNode }
type AppParts = {
  AppCell: (props: {
    cell: unknown
    children: (cell: Rendered) => React.ReactNode
  }) => React.ReactNode
  AppHeader: (props: {
    header: unknown
    children: (header: Rendered) => React.ReactNode
  }) => React.ReactNode
}

/** The column that holds row actions stays visible at the inline end while scrolling. */
const ACTIONS_COLUMN = 'actions'
// Opaque so scrolled cells pass under it; follows the row's hover and selected colours.
const stickyClass =
  'sticky end-0 bg-background shadow-[inset_1px_0_0_var(--border)] [tr:hover>&]:bg-[color-mix(in_oklch,var(--muted)_50%,var(--background))] [tr[data-state=selected]>&]:bg-muted'

/**
 * The table itself (shadcn `Table`), with every state a list needs:
 * skeleton rows while the first page loads, an error with retry, an empty state (with «clear
 * filters» when filters hide every row), and a spinner while `keepPreviousData` refreshes.
 * A column with id `actions` sticks to the inline end.
 *
 * @example
 * <table.AppTable>
 *   <table.DataTableToolbar />
 *   <table.DataTable query={orders} />
 *   <table.DataTablePagination />
 * </table.AppTable>
 */
export function DataTable({
  query,
  emptyTitle = 'موردی وجود ندارد',
  className,
}: DataTableProps) {
  const table = useTableContext()
  const app = table as unknown as AppParts
  const errors = useErrors()
  const search = getTableSearch(table)
  const columns = table.getVisibleLeafColumns()
  const rows = table.getRowModel().rows
  const refreshing = query && query.isFetching && !query.isPending

  const message = (content: React.ReactNode) => (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={columns.length} className="p-0">
        {content}
      </TableCell>
    </TableRow>
  )

  let body: React.ReactNode
  if (query?.isPending) {
    body = Array.from(
      { length: Math.min(table.state.pagination.pageSize, 8) },
      (_, i) => (
        <TableRow key={i} className="hover:bg-transparent">
          {columns.map((column) => (
            <TableCell key={column.id}>
              <Skeleton className="h-4 w-full max-w-32" />
            </TableCell>
          ))}
        </TableRow>
      ),
    )
  } else if (query?.isError) {
    body = message(
      <Empty className="py-10">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconAlertTriangle />
          </EmptyMedia>
          <EmptyTitle>بارگذاری فهرست ناموفق بود</EmptyTitle>
          <EmptyDescription>{errors.toMessage(query.error)}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" onClick={() => void query.refetch()}>
            تلاش دوباره
          </Button>
        </EmptyContent>
      </Empty>,
    )
  } else if (rows.length === 0) {
    body = message(
      search?.hasFilters ? (
        <Empty className="py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconFilterOff />
            </EmptyMedia>
            <EmptyTitle>نتیجه‌ای پیدا نشد</EmptyTitle>
            <EmptyDescription>
              با فیلترهای فعلی ردیفی وجود ندارد.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={search.clearFilters}>
              پاک کردن فیلترها
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <Empty className="py-10">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconInbox />
            </EmptyMedia>
            <EmptyTitle>{emptyTitle}</EmptyTitle>
          </EmptyHeader>
        </Empty>
      ),
    )
  } else {
    body = rows.map((row) => (
      <TableRow
        key={row.id}
        data-state={row.getIsSelected() ? 'selected' : undefined}
      >
        {row.getVisibleCells().map((cell) => (
          <TableCell
            key={cell.id}
            className={cn(cell.column.id === ACTIONS_COLUMN && stickyClass)}
          >
            <app.AppCell cell={cell}>{(c) => <c.FlexRender />}</app.AppCell>
          </TableCell>
        ))}
      </TableRow>
    ))
  }

  return (
    <div
      data-slot="data-table"
      aria-busy={query?.isFetching || undefined}
      className={cn('relative overflow-hidden rounded-md border', className)}
    >
      {refreshing && (
        <div className="absolute end-2 top-2 z-10">
          <Spinner aria-label="در حال به‌روزرسانی فهرست" />
        </div>
      )}
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id} className="hover:bg-transparent">
              {group.headers.map((header) => (
                <TableHead
                  key={header.id}
                  colSpan={header.colSpan}
                  className={cn(
                    header.column.id === ACTIONS_COLUMN && stickyClass,
                  )}
                >
                  {header.isPlaceholder ? null : (
                    <app.AppHeader header={header}>
                      {(h) => <h.FlexRender />}
                    </app.AppHeader>
                  )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody
          className={cn(refreshing && 'opacity-60 transition-opacity')}
        >
          {body}
        </TableBody>
      </Table>
    </div>
  )
}
