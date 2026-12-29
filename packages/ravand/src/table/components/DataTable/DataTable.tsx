'use client'

import {
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { createPortal } from 'react-dom'

import { useIsMobile } from '@bonyad/ui/hooks/use-mobile'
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
import type { Row } from '@tanstack/react-table'
import { cn } from 'tailwind-variants'

import { useRavandStrings } from '../../../app'
import { DataTableColumnHeader } from '../../headers/DataTableColumnHeader/DataTableColumnHeader'
import { getTableSearch } from '../../search/useTableSearch/useTableSearch'
import {
  type RavandColumnMeta,
  type RavandTableFeatures,
  useTableContext,
} from '../../tableContexts'
import { DataTableCards } from './DataTableCards'
import { DataTableMessage } from './DataTableMessage'
import { useRowHotkeys } from './useRowHotkeys'

/** The part of a TanStack Query result `DataTable` reads. */
export interface DataTableQuery {
  isPending: boolean
  isError: boolean
  isFetching: boolean
  error: unknown
  refetch: () => unknown
}

/**
 * How `DataTable` renders its rows:
 * - `'auto'` (default): cards below `md` (`useIsMobile`), table on desktop.
 * - `'table'`: always a table (scrolls horizontally on narrow screens).
 * - `'cards'`: always cards, even on desktop, where they make a grid.
 *
 * @example
 * <table.DataTable query={orders} layout="table" />
 */
export type DataTableLayout = 'auto' | 'table' | 'cards'

export interface DataTableProps {
  /** The list's query: drives the loading, error and refreshing states. */
  query?: DataTableQuery
  /** Shown when the list is empty and no filter is set. @default «موردی وجود ندارد» / "Nothing here yet" */
  emptyTitle?: string
  /**
   * Responsive layout mode: `'auto'` switches to cards below `md`, `'table'` stays a table,
   * `'cards'` always renders cards.
   * @default 'auto'
   */
  layout?: DataTableLayout
  /**
   * Custom content for one card when in card layout, from TanStack's `Row`: the data is
   * `row.original`. Ravand still renders the list item, card
   * shell and selected styling around it.
   */
  // oxlint-disable-next-line typescript/no-explicit-any -- DataTable is registered without a row generic
  renderCard?: (row: Row<RavandTableFeatures, any>) => ReactNode
  className?: string
}

/**
 * `useAppTable` attaches `AppCell` / `AppHeader` to the table it puts in context; they provide
 * the cell/header context the registered cell and header components (`cell.MoneyCell`) read.
 */
type Rendered = { FlexRender: () => ReactNode }
type AppParts = {
  AppCell: (props: {
    cell: unknown
    children: (cell: Rendered) => ReactNode
  }) => ReactNode
  AppHeader: (props: {
    header: unknown
    children: (header: Rendered) => ReactNode
  }) => ReactNode
}

/** The column that holds row selection checkboxes. */
const SELECT_COLUMN = 'select'
/** The column that holds row actions stays visible at the inline end while scrolling. */
const ACTIONS_COLUMN = 'actions'
/** The page's rows, so the table keeps its height when they arrive, up to a screenful. */
const MAX_SKELETON_ROWS = 20
/** By the table's own width: 672, 768 and 896px (about 720 on a tablet, 976 on a 1280px laptop). */
const hideBelowClass: Record<'md' | 'lg' | 'xl', string> = {
  md: 'hidden @2xl/table:table-cell',
  lg: 'hidden @3xl/table:table-cell',
  xl: 'hidden @4xl/table:table-cell',
}
// Opaque so scrolled cells pass under it; matches the card surface, row hover (40% muted) and
// selection (6% primary), mixed in oklab like Tailwind's `/6` (oklch turns the blue pink), with
// the inner divider flipped for RTL, and a scroll shadow shown only when content sits past the inline-end edge.
const stickyEdgeShadow =
  'z-1 before:pointer-events-none before:absolute before:inset-y-0 before:end-full before:w-4 before:bg-linear-to-l before:from-foreground/[0.06] before:to-transparent before:opacity-0 before:transition-opacity rtl:before:bg-linear-to-r dark:before:from-black/30 [[data-slot=data-table][data-end-overflow]_&]:before:opacity-100'
const stickyCellClass = cn(
  'sticky end-0 bg-card shadow-[inset_1px_0_0_var(--border)] rtl:shadow-[inset_-1px_0_0_var(--border)] transition-colors [tr:hover>&]:bg-[color-mix(in_oklab,var(--muted)_40%,var(--card))] [tr:has([aria-expanded=true])>&]:bg-[color-mix(in_oklab,var(--muted)_40%,var(--card))] [tr[data-state=selected]>&]:bg-[color-mix(in_oklab,var(--primary)_6%,var(--card))]',
  stickyEdgeShadow,
)
const stickyHeadClass = cn(
  'sticky end-0 bg-[color-mix(in_oklab,var(--muted)_50%,var(--card))] shadow-[inset_1px_0_0_var(--border)] rtl:shadow-[inset_-1px_0_0_var(--border)]',
  stickyEdgeShadow,
)

const subscribeNoop = () => () => {}
const isClient = () => true
const isServer = () => false

/**
 * The table itself (shadcn `Table` on desktop, responsive cards on mobile by default), with
 * every state a list needs: skeleton rows/cards while the first page loads, an error with retry,
 * an empty state (with «clear filters» when filters hide every row), and a spinner while
 * `keepPreviousData` refreshes. A column with id `actions` sticks to the inline end in table mode.
 * In table mode the keyboard moves through rows: `J` / `K` focus the next / previous row, `X`
 * selects it, `Enter` opens it (its first link); `?` lists them.
 *
 * DataTable renders its own card. Place it directly inside AppTable without an extra Card or bg-card wrapper.
 *
 * A row has no colour of its own. Mark one that needs attention (an overdue invoice) in its cells: a
 * `StatusCell` or `Badge` with `color` says why in words, also on a phone's card.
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
  emptyTitle,
  layout = 'auto',
  renderCard,
  className,
}: DataTableProps) {
  const isMobile = useIsMobile()
  const t = useRavandStrings()
  const table = useTableContext()
  const app = table as unknown as AppParts
  const search = getTableSearch(table)
  const container = useRef<HTMLDivElement>(null)
  const cards = layout === 'cards' || (layout === 'auto' && isMobile)
  const rows = table.getRowModel().rows
  const columns = table.getVisibleLeafColumns()
  const [hasEndOverflow, setHasEndOverflow] = useState(false)
  useRowHotkeys(container, {
    enabled: !cards && !query?.isPending && rows.length > 0,
    toggle: (index) => {
      const row = rows[index]
      if (row?.getCanSelect()) row.toggleSelected()
    },
  })

  useEffect(() => {
    if (cards) return
    const scroller = container.current?.querySelector<HTMLElement>(
      '[data-slot="table-container"]',
    )
    if (!scroller) return
    const update = () => {
      setHasEndOverflow(
        scroller.scrollWidth -
          scroller.clientWidth -
          Math.abs(scroller.scrollLeft) >
          1,
      )
    }
    update()
    scroller.addEventListener('scroll', update, { passive: true })
    const observer =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(update)
    observer?.observe(scroller)
    if (scroller.firstElementChild) {
      observer?.observe(scroller.firstElementChild)
    }
    return () => {
      scroller.removeEventListener('scroll', update)
      observer?.disconnect()
    }
  }, [cards])

  // The page is past the end (its last rows were deleted, or the link is old) while the server
  // still counts rows: show the last page that exists instead of an empty list.
  const { pageIndex } = table.state.pagination
  const lastPage =
    rows.length === 0 && table.options.rowCount ? table.getPageCount() - 1 : -1
  const pastEnd = lastPage >= 0 && pageIndex > lastPage
  useEffect(() => {
    if (pastEnd) table.setPageIndex(lastPage)
  }, [pastEnd, lastPage, table])

  // Announce settled async fetch results politely without firing on initial untouched mount.
  const fetching = Boolean(query && (query.isPending || query.isFetching))
  const wasFetchingRef = useRef(fetching)
  const [announcement, setAnnouncement] = useState('')
  const settledMessage = query?.isError
    ? t.listLoadFailedAnnouncement
    : t.listResultsAnnouncement(
        rows.length === 0 ? 0 : (table.options.rowCount ?? rows.length),
      )

  useEffect(() => {
    if (fetching) {
      wasFetchingRef.current = true
      return
    }
    if (wasFetchingRef.current) {
      wasFetchingRef.current = false
      setAnnouncement(settledMessage)
    }
  }, [fetching, settledMessage])

  // Portal the polite live region to document.body so modal dialogs' inert management (which keeps
  // live regions and their ancestors non-inert) never leaves MainLayout's scrollable main-content
  // non-inert with zero focusable descendants (axe scrollable-region-focusable).
  const mounted = useSyncExternalStore(subscribeNoop, isClient, isServer)
  const liveRegion = mounted
    ? createPortal(
        <output
          data-slot="data-table-status"
          className="sr-only"
          aria-live="polite"
          aria-atomic="true"
        >
          {announcement}
        </output>,
        document.body,
      )
    : null

  if (cards) {
    return (
      <>
        <DataTableCards
          query={query}
          emptyTitle={emptyTitle}
          renderCard={renderCard}
          className={className}
        />
        {liveRegion}
      </>
    )
  }

  const refreshing = query && query.isFetching && !query.isPending

  const message = (content: ReactNode) => (
    <TableRow className="hover:bg-transparent">
      <TableCell
        colSpan={columns.length}
        className="p-0 first:ps-0 last:pe-0 xl:px-0 xl:first:ps-0 xl:last:pe-0"
      >
        {content}
      </TableCell>
    </TableRow>
  )

  let body: ReactNode
  if (query?.isPending) {
    body = Array.from(
      { length: Math.min(table.state.pagination.pageSize, MAX_SKELETON_ROWS) },
      (_, i) => (
        <TableRow key={i} className="hover:bg-transparent">
          {columns.map((column) => {
            const meta = column.columnDef.meta as RavandColumnMeta | undefined
            return (
              <TableCell
                key={column.id}
                className={cn(
                  meta?.align === 'end' && 'text-end',
                  meta?.hideBelow && hideBelowClass[meta.hideBelow],
                )}
              >
                {/* As tall as the cell will be: a line of text, or a row action's button. */}
                <div
                  className={cn(
                    'flex items-center',
                    meta?.align === 'end' && 'justify-end',
                    column.id === ACTIONS_COLUMN ? 'h-8.5' : 'h-lh',
                  )}
                >
                  <Skeleton className="h-4 w-full max-w-32" />
                </div>
              </TableCell>
            )
          })}
        </TableRow>
      ),
    )
  } else if (query?.isError) {
    body = message(
      <DataTableMessage error={query.error} onRetry={() => query.refetch()} />,
    )
  } else if (rows.length === 0) {
    body = message(
      <DataTableMessage
        hasFilters={search?.hasFilters}
        onClearFilters={search?.clearFilters}
        emptyTitle={emptyTitle}
      />,
    )
  } else {
    body = rows.map((row, index) => (
      <TableRow
        key={row.id}
        data-state={row.getIsSelected() ? 'selected' : undefined}
        // Focused by J / K (useRowHotkeys), never by Tab.
        data-row-index={index}
        tabIndex={-1}
        className="outline-none focus-visible:bg-muted/40 focus-visible:shadow-[inset_0_0_0_2px_var(--ring)]"
      >
        {row.getVisibleCells().map((cell) => {
          const meta = cell.column.columnDef.meta as
            | RavandColumnMeta
            | undefined
          return (
            <TableCell
              key={cell.id}
              className={cn(
                cell.column.id === ACTIONS_COLUMN && stickyCellClass,
                meta?.align === 'end' && 'text-end',
                meta?.hideBelow && hideBelowClass[meta.hideBelow],
              )}
            >
              <app.AppCell cell={cell}>{(c) => <c.FlexRender />}</app.AppCell>
            </TableCell>
          )
        })}
      </TableRow>
    ))
  }

  return (
    <>
      <div
        ref={container}
        data-slot="data-table"
        data-layout="table"
        data-end-overflow={hasEndOverflow ? '' : undefined}
        aria-busy={query?.isFetching || undefined}
        className={cn(
          '@container/table relative overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-border',
          className,
        )}
      >
        {refreshing && (
          <div
            data-slot="data-table-refresh"
            className="absolute end-3 top-3 z-10"
          >
            <Spinner aria-label={t.listRefreshing} />
          </div>
        )}
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id} className="hover:bg-transparent">
                {group.headers.map((header) => {
                  const isStringHeader =
                    typeof header.column.columnDef.header === 'string'
                  const isSortable = Boolean(
                    search?.sort.includes(header.column.id) &&
                    header.column.id !== SELECT_COLUMN &&
                    header.column.id !== ACTIONS_COLUMN,
                  )
                  const sorted = header.column.getIsSorted()
                  const ariaSort =
                    !header.isPlaceholder && (isSortable || sorted)
                      ? sorted === 'asc'
                        ? 'ascending'
                        : sorted === 'desc'
                          ? 'descending'
                          : 'none'
                      : undefined
                  const meta = header.column.columnDef.meta as
                    | RavandColumnMeta
                    | undefined
                  return (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      aria-sort={ariaSort}
                      className={cn(
                        header.column.id === ACTIONS_COLUMN && stickyHeadClass,
                        meta?.align === 'end' && 'text-end',
                        meta?.hideBelow && hideBelowClass[meta.hideBelow],
                      )}
                    >
                      {header.isPlaceholder ? null : (
                        <app.AppHeader header={header}>
                          {(h) =>
                            isStringHeader && isSortable ? (
                              <DataTableColumnHeader
                                title={header.column.columnDef.header as string}
                              />
                            ) : (
                              <h.FlexRender />
                            )
                          }
                        </app.AppHeader>
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody
            className={cn(
              'transition-opacity duration-150',
              refreshing && 'opacity-60',
            )}
          >
            {body}
          </TableBody>
        </Table>
      </div>
      {liveRegion}
    </>
  )
}
