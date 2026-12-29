'use client'

import type { ReactNode } from 'react'

import { Checkbox } from '@bonyad/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@bonyad/ui/select'
import { Skeleton } from '@bonyad/ui/skeleton'
import { Spinner } from '@bonyad/ui/spinner'
import { Truncate } from '@bonyad/ui/truncate'
import { IconArrowsSort } from '@tabler/icons-react'
import type { Cell, Row, RowData } from '@tanstack/react-table'
import { cn } from 'tailwind-variants'

import { useRavandStrings } from '../../../app'
import { columnLabel } from '../../columns/columnLabel'
import { getTableSearch } from '../../search/useTableSearch/useTableSearch'
import {
  type RavandColumnMeta,
  type RavandTableFeatures,
  useTableContext,
} from '../../tableContexts'
import { phoneButtonsClass } from '../../touchTargets'
import type { DataTableQuery } from './DataTable'
import { DataTableMessage } from './DataTableMessage'

type Rendered = { FlexRender: () => ReactNode }
type AppCellComponent = (props: {
  cell: unknown
  children: (cell: Rendered) => ReactNode
}) => ReactNode

export interface DataTableCardsProps {
  query?: DataTableQuery
  emptyTitle?: string
  // oxlint-disable-next-line typescript/no-explicit-any -- DataTable is registered without a row generic
  renderCard?: (row: Row<RavandTableFeatures, any>) => ReactNode
  className?: string
}

const SELECT_COLUMN = 'select'
const ACTIONS_COLUMN = 'actions'

type AnyCell = Cell<RavandTableFeatures, RowData, unknown>

interface CardSlots {
  select?: AnyCell
  actions?: AnyCell
  title?: AnyCell
  subtitle?: AnyCell
  badges: AnyCell[]
  fields: AnyCell[]
}

/** Splits a row's visible cells into card header slots and detail-grid fields. */
function partitionCells(cells: AnyCell[]): CardSlots {
  let select: AnyCell | undefined
  let actions: AnyCell | undefined
  let title: AnyCell | undefined
  let subtitle: AnyCell | undefined
  const badges: AnyCell[] = []
  const candidates: AnyCell[] = []

  for (const cell of cells) {
    if (cell.column.id === SELECT_COLUMN) {
      select = cell
      continue
    }
    if (cell.column.id === ACTIONS_COLUMN) {
      actions = cell
      continue
    }
    const role = (cell.column.columnDef.meta as RavandColumnMeta | undefined)
      ?.card
    if (role === 'hidden') continue
    if (role === 'title' && !title) {
      title = cell
      continue
    }
    if (role === 'subtitle' && !subtitle) {
      subtitle = cell
      continue
    }
    if (role === 'badge') {
      badges.push(cell)
      continue
    }
    candidates.push(cell)
  }

  // Zero-config fallback: promote the first unannotated data cell to the card's title.
  if (!title && candidates.length > 0) {
    const promotedIndex = candidates.findIndex((cell) => {
      const role = (cell.column.columnDef.meta as RavandColumnMeta | undefined)
        ?.card
      return role === undefined
    })
    if (promotedIndex !== -1) {
      title = candidates.splice(promotedIndex, 1)[0]
    }
  }

  return { select, actions, title, subtitle, badges, fields: candidates }
}

/** `meta.cardFullWidth`; a card with one field has a one-column grid, where a span would add a column. */
const isFullWidth = (cell: AnyCell, slots: CardSlots) =>
  slots.fields.length > 1 &&
  (cell.column.columnDef.meta as RavandColumnMeta | undefined)?.cardFullWidth

/** One column on a phone; as many as fit on a wider screen. */
const cardGridClass =
  'grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-3'

/** Inline links and buttons inside mobile card content get a >= 40px tap area without changing layout. */
const cardLinkTouchClass =
  'max-md:[&_:is(a,button):not([role=switch],[role=checkbox])]:relative max-md:[&_:is(a,button):not([role=switch],[role=checkbox])]:after:absolute max-md:[&_:is(a,button):not([role=switch],[role=checkbox])]:after:top-1/2 max-md:[&_:is(a,button):not([role=switch],[role=checkbox])]:after:start-1/2 max-md:[&_:is(a,button):not([role=switch],[role=checkbox])]:after:h-full max-md:[&_:is(a,button):not([role=switch],[role=checkbox])]:after:w-full max-md:[&_:is(a,button):not([role=switch],[role=checkbox])]:after:min-h-10 max-md:[&_:is(a,button):not([role=switch],[role=checkbox])]:after:min-w-10 max-md:[&_:is(a,button):not([role=switch],[role=checkbox])]:after:-translate-x-1/2 rtl:max-md:[&_:is(a,button):not([role=switch],[role=checkbox])]:after:translate-x-1/2 max-md:[&_:is(a,button):not([role=switch],[role=checkbox])]:after:-translate-y-1/2'

/**
 * A title takes up to two lines, also when its cell asks for one (`Truncate`, `TextCell truncate`);
 * small secondary text under the name stays on one.
 */
const cardTitleClass =
  'line-clamp-2 text-[15px] leading-snug font-semibold break-words [&_.truncate:not(.text-xs,.text-xs_*)]:line-clamp-2 [&_.truncate:not(.text-xs,.text-xs_*)]:max-w-full [&_.truncate:not(.text-xs,.text-xs_*)]:whitespace-normal'

/**
 * The line clamp cuts off what a link draws outside itself, so the title's first link or button
 * measures its tap area from the box around the clamp. A control after it keeps its own, on top.
 */
const cardTitleTouchClass =
  'max-md:[&_:is(a,button):not([role=switch],[role=checkbox]):not(:is(a,button)~*)]:static'

const cardSurfaceClass =
  'flex h-full flex-col rounded-xl bg-card text-card-foreground shadow-sm ring-1 ring-border transition-[box-shadow,background-color] data-[state=selected]:bg-primary/4 data-[state=selected]:ring-primary/40 dark:data-[state=selected]:bg-primary/8'

/**
 * Responsive card list for `DataTable`: renders a select-all + sort bar above the cards,
 * with every cell going through `AppCell` so registered cells keep their formatting.
 */
export function DataTableCards({
  query,
  emptyTitle,
  renderCard,
  className,
}: DataTableCardsProps) {
  const t = useRavandStrings()
  const table = useTableContext()
  const AppCell = (table as unknown as { AppCell: AppCellComponent }).AppCell
  const search = getTableSearch(table)
  const rows = table.getRowModel().rows
  const refreshing = Boolean(query && query.isFetching && !query.isPending)

  const hasSelect = table
    .getVisibleLeafColumns()
    .some((col) => col.id === SELECT_COLUMN)

  // Mirror DataTableColumnHeader: use `tableSearch.sort` when present; without `tableSearch`,
  // only show sorting when client-side or controlled sorting is wired (`manualSorting: false` or
  // `onSortingChange`), since TanStack accessor columns default `getCanSort()` to true.
  const sortingWired =
    table.options.manualSorting === false ||
    table.options.onSortingChange !== undefined
  const sortableColumns = search
    ? // A key the server can sort by but no column shows has no label: it stays out of the menu.
      search.sort.flatMap((id) => {
        const col = table.getAllLeafColumns().find((c) => c.id === id)
        return col ? [{ id, label: columnLabel(col) }] : []
      })
    : sortingWired
      ? table
          .getAllLeafColumns()
          .filter(
            (col) =>
              col.id !== SELECT_COLUMN &&
              col.id !== ACTIONS_COLUMN &&
              col.getCanSort(),
          )
          .map((col) => ({ id: col.id, label: columnLabel(col) }))
      : []

  const sortItems = sortableColumns.flatMap(({ id, label }) => [
    { value: id, label: t.sortOption(label, 'asc') },
    { value: `-${id}`, label: t.sortOption(label, 'desc') },
  ])

  const activeSort = table.state.sorting[0]
  const currentSort =
    activeSort && sortableColumns.some(({ id }) => id === activeSort.id)
      ? `${activeSort.desc ? '-' : ''}${activeSort.id}`
      : null

  const showControls =
    !query?.isPending &&
    !query?.isError &&
    rows.length > 0 &&
    (hasSelect || sortItems.length > 0)

  // While the first page loads the bar is empty, so the cards don't move down when it arrives.
  const showHeader =
    showControls ||
    refreshing ||
    (query?.isPending && (hasSelect || sortItems.length > 0))

  return (
    <div
      data-slot="data-table"
      data-layout="cards"
      aria-busy={query?.isFetching || undefined}
      className={cn('relative flex flex-col gap-3', className)}
    >
      {showHeader && (
        <div className="flex min-h-10 items-center justify-between gap-3 px-0.5 md:min-h-8.5">
          {showControls && hasSelect ? (
            <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 text-sm font-medium select-none max-md:min-h-10">
              <Checkbox
                aria-label={t.selectAllRows}
                checked={
                  table.getIsAllPageRowsSelected()
                    ? true
                    : table.getIsSomePageRowsSelected()
                      ? 'indeterminate'
                      : false
                }
                onCheckedChange={(checked) =>
                  table.toggleAllPageRowsSelected(checked === true)
                }
              />
              <span>{t.selectAll}</span>
            </label>
          ) : (
            <span />
          )}

          <div className="ms-auto flex min-w-0 items-center gap-2">
            {refreshing && (
              <span data-slot="data-table-refresh" className="inline-flex">
                <Spinner aria-label={t.listRefreshing} />
              </span>
            )}
            {showControls && sortItems.length > 0 && (
              <Select
                items={sortItems}
                value={currentSort}
                onValueChange={(next) => {
                  if (!next) return
                  const desc = next.startsWith('-')
                  const id = desc ? next.slice(1) : next
                  table.setSorting([{ id, desc }])
                }}
              >
                <SelectTrigger
                  size="sm"
                  aria-label={t.sortBy}
                  className="w-auto max-w-56 min-w-0 max-md:data-[size=sm]:h-10"
                >
                  <IconArrowsSort className="size-3.5 shrink-0 text-muted-foreground" />
                  <SelectValue placeholder={t.sortBy} />
                </SelectTrigger>
                <SelectContent align="end">
                  <SelectGroup>
                    <SelectLabel className="mb-1 border-b border-border/60 px-2.5 pt-0.5 pb-2.5 text-center font-heading text-sm font-medium text-foreground md:hidden">
                      {t.sortBy}
                    </SelectLabel>
                    {sortItems.map((item) => (
                      <SelectItem
                        key={item.value}
                        value={item.value}
                        className="aria-selected:bg-accent/60 aria-selected:font-medium aria-selected:text-foreground [&_[data-slot=select-item-indicator]]:text-primary"
                      >
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          </div>
        </div>
      )}

      {query?.isPending ? (
        <div className={cardGridClass}>
          {Array.from(
            { length: Math.min(table.state.pagination.pageSize, 10) },
            (_, i) => (
              <CardSkeleton key={i} />
            ),
          )}
        </div>
      ) : query?.isError ? (
        <div className="rounded-xl bg-card shadow-sm ring-1 ring-border">
          <DataTableMessage
            error={query.error}
            onRetry={() => query.refetch()}
          />
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-xl bg-card shadow-sm ring-1 ring-border">
          <DataTableMessage
            hasFilters={search?.hasFilters}
            onClearFilters={search?.clearFilters}
            emptyTitle={emptyTitle}
          />
        </div>
      ) : (
        <ul
          className={cn(
            cardGridClass,
            'transition-opacity duration-150',
            refreshing && 'opacity-60',
          )}
        >
          {rows.map((row) => {
            const selected = row.getIsSelected()
            if (renderCard) {
              return (
                <li
                  key={row.id}
                  data-slot="data-table-card"
                  data-state={selected ? 'selected' : undefined}
                >
                  <article
                    data-state={selected ? 'selected' : undefined}
                    className={cardSurfaceClass}
                  >
                    {/* oxlint-disable-next-line typescript/no-explicit-any -- DataTable is registered without a row generic */}
                    {renderCard(row as Row<RavandTableFeatures, any>)}
                  </article>
                </li>
              )
            }

            const slots = partitionCells(
              row.getVisibleCells() as unknown as AnyCell[],
            )
            const hasCardHeader = Boolean(
              slots.select ||
              slots.title ||
              slots.subtitle ||
              slots.badges.length > 0,
            )

            return (
              <li
                key={row.id}
                data-slot="data-table-card"
                data-state={selected ? 'selected' : undefined}
              >
                <article
                  data-state={selected ? 'selected' : undefined}
                  className={cardSurfaceClass}
                >
                  {hasCardHeader && (
                    <div
                      data-slot="data-table-card-header"
                      className={cn(
                        'flex flex-wrap items-start gap-x-3 gap-y-2 p-4',
                        (slots.fields.length > 0 || slots.actions) && 'pb-3',
                      )}
                    >
                      {(slots.select || slots.title || slots.subtitle) && (
                        <div className="flex min-w-[min(10rem,100%)] flex-1 items-start gap-3">
                          {slots.select && (
                            <div className="shrink-0 pt-0.5 max-md:[&_[role=checkbox]]:after:-inset-3">
                              <AppCell cell={slots.select}>
                                {(c) => <c.FlexRender />}
                              </AppCell>
                            </div>
                          )}

                          {(slots.title || slots.subtitle) && (
                            <div className="min-w-0 flex-1">
                              {slots.title && (
                                <div className="relative">
                                  <div
                                    className={cn(
                                      cardTitleClass,
                                      cardLinkTouchClass,
                                      cardTitleTouchClass,
                                    )}
                                  >
                                    <AppCell cell={slots.title}>
                                      {(c) => <c.FlexRender />}
                                    </AppCell>
                                  </div>
                                </div>
                              )}
                              {slots.subtitle && (
                                <div
                                  className={cn(
                                    'mt-0.5 min-w-0 text-[13px] text-muted-foreground [&_.flex-col>*]:min-w-0 [&_.flex-col>*]:truncate',
                                    cardLinkTouchClass,
                                  )}
                                >
                                  <Truncate>
                                    <AppCell cell={slots.subtitle}>
                                      {(c) => <c.FlexRender />}
                                    </AppCell>
                                  </Truncate>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {slots.badges.length > 0 && (
                        <div
                          data-slot="data-table-card-badges"
                          className="ms-auto flex shrink-0 flex-wrap items-center justify-end gap-1.5"
                        >
                          {slots.badges.map((cell) => (
                            <AppCell key={cell.id} cell={cell}>
                              {(c) => <c.FlexRender />}
                            </AppCell>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {slots.fields.length > 0 && (
                    <dl
                      className={cn(
                        'grid gap-x-4 gap-y-3 px-4 py-3',
                        slots.fields.length === 1
                          ? 'grid-cols-1'
                          : 'grid-cols-2',
                        hasCardHeader && 'border-t border-border/70',
                      )}
                    >
                      {slots.fields.map((cell) => (
                        <div
                          key={cell.id}
                          className={cn(
                            'min-w-0',
                            isFullWidth(cell, slots) && 'col-span-2',
                          )}
                        >
                          <dt className="text-xs text-muted-foreground">
                            {columnLabel(cell.column)}
                          </dt>
                          <dd
                            className={cn(
                              'mt-0.5 min-w-0 overflow-hidden text-sm font-medium text-ellipsis wrap-anywhere [&_.text-end]:text-start [&_.whitespace-nowrap]:whitespace-normal',
                              cardLinkTouchClass,
                            )}
                          >
                            <AppCell cell={cell}>
                              {(c) => <c.FlexRender />}
                            </AppCell>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {slots.actions && (
                    <div
                      data-slot="data-table-card-actions"
                      className={cn(
                        'mt-auto flex flex-wrap items-center justify-end gap-1 px-4 py-2',
                        (hasCardHeader || slots.fields.length > 0) &&
                          'border-t border-border/70',
                        phoneButtonsClass,
                      )}
                    >
                      <AppCell cell={slots.actions}>
                        {(c) => <c.FlexRender />}
                      </AppCell>
                    </div>
                  )}
                </article>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

/** A loading card with the lines the real one will have, from the visible columns' `meta.card`. */
function CardSkeleton() {
  const table = useTableContext()
  const slots = partitionCells(
    table
      .getVisibleLeafColumns()
      .map((column) => ({ column }) as unknown as AnyCell),
  )
  const line = (width: string) => (
    <div className="flex h-lh items-center">
      <Skeleton className={cn('h-4', width)} />
    </div>
  )
  return (
    <div className="rounded-xl bg-card shadow-sm ring-1 ring-border">
      <div className="flex flex-wrap items-start gap-x-3 gap-y-2 p-4 pb-3">
        {slots.select && <Skeleton className="mt-0.5 size-4.5 rounded-xs" />}
        <div className="min-w-0 flex-1">
          <div className="text-[15px] leading-snug">{line('w-28')}</div>
          {slots.subtitle && (
            <div className="mt-0.5 text-[13px]">{line('w-20')}</div>
          )}
        </div>
        {slots.badges.length > 0 && (
          <div className="ms-auto shrink-0">
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        )}
      </div>
      {slots.fields.length > 0 && (
        <div
          className={cn(
            'grid gap-x-4 gap-y-3 border-t border-border/70 px-4 py-3',
            slots.fields.length > 1 && 'grid-cols-2',
          )}
        >
          {slots.fields.map((cell) => (
            <div
              key={cell.column.id}
              className={cn(isFullWidth(cell, slots) && 'col-span-2')}
            >
              <div className="text-xs">{line('w-14')}</div>
              <div className="mt-0.5 text-sm">{line('w-24 max-w-full')}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
