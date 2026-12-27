import type { ReactNode } from 'react'

import { Checkbox } from '@bonyad/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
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
import { agentTableRef } from '../../agentTables'
import { columnLabel } from '../../columns/columnLabel'
import { getTableSearch } from '../../search/useTableSearch/useTableSearch'
import {
  type RavandColumnMeta,
  type RavandTableFeatures,
  useTableContext,
} from '../../tableContexts'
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

/** One column on a phone; as many as fit on a wider screen. */
const cardGridClass =
  'grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-3'

const cardSurfaceClass =
  'h-full rounded-xl bg-card text-card-foreground shadow-sm ring-1 ring-border transition-[box-shadow,background-color] data-[state=selected]:bg-primary/4 data-[state=selected]:ring-primary/40 dark:data-[state=selected]:bg-primary/8'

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

  // Mirror DataTableColumnHeader: use `tableSearch.sort` when present, else sortable columns.
  const sortableColumns = search
    ? // A key the server can sort by but no column shows has no label: it stays out of the menu.
      search.sort.flatMap((id) => {
        const col = table.getAllLeafColumns().find((c) => c.id === id)
        return col ? [{ id, label: columnLabel(col) }] : []
      })
    : table
        .getAllLeafColumns()
        .filter(
          (col) =>
            col.id !== SELECT_COLUMN &&
            col.id !== ACTIONS_COLUMN &&
            col.getCanSort(),
        )
        .map((col) => ({ id: col.id, label: columnLabel(col) }))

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

  const showHeader = showControls || refreshing

  return (
    <div
      ref={agentTableRef(table, query)}
      data-slot="data-table"
      data-layout="cards"
      aria-busy={query?.isFetching || undefined}
      className={cn('relative flex flex-col gap-3', className)}
    >
      {showHeader && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
          {showControls && hasSelect ? (
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium select-none">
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

          <div className="ms-auto flex items-center gap-2">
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
                  className="w-auto max-w-56"
                >
                  <IconArrowsSort className="size-3.5 shrink-0 text-muted-foreground" />
                  <SelectValue placeholder={t.sortBy} />
                </SelectTrigger>
                <SelectContent align="end">
                  <SelectGroup>
                    {sortItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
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
            { length: Math.min(table.state.pagination.pageSize, 4) },
            (_, i) => (
              <div
                key={i}
                className="rounded-xl bg-card p-4 shadow-sm ring-1 ring-border"
              >
                <div className="flex items-start justify-between gap-3 pb-3">
                  <div className="flex items-start gap-3">
                    {hasSelect && (
                      <Skeleton className="mt-0.5 size-4 rounded-xs" />
                    )}
                    <div className="flex flex-col gap-1.5">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border/70 pt-3">
                  {Array.from({ length: 4 }, (_field, j) => (
                    <div key={j} className="flex flex-col gap-1.5">
                      <Skeleton className="h-3 w-14" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  ))}
                </div>
              </div>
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
              slots.badges.length > 0 ||
              slots.actions,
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
                        slots.fields.length > 0 && 'pb-3',
                      )}
                    >
                      {(slots.select || slots.title || slots.subtitle) && (
                        <div className="flex min-w-[min(10rem,100%)] flex-1 items-start gap-3">
                          {slots.select && (
                            <div className="shrink-0 pt-0.5">
                              <AppCell cell={slots.select}>
                                {(c) => <c.FlexRender />}
                              </AppCell>
                            </div>
                          )}

                          {(slots.title || slots.subtitle) && (
                            <div className="min-w-0 flex-1">
                              {slots.title && (
                                <div className="line-clamp-2 text-[15px] leading-snug font-semibold break-words">
                                  <AppCell cell={slots.title}>
                                    {(c) => <c.FlexRender />}
                                  </AppCell>
                                </div>
                              )}
                              {slots.subtitle && (
                                <div className="mt-0.5 min-w-0 text-[13px] text-muted-foreground">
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

                      {slots.badges.length > 0 && !slots.actions && (
                        <div
                          data-slot="data-table-card-badges"
                          className="ms-auto flex shrink-0 flex-wrap items-center gap-1.5"
                        >
                          {slots.badges.map((cell) => (
                            <AppCell key={cell.id} cell={cell}>
                              {(c) => <c.FlexRender />}
                            </AppCell>
                          ))}
                        </div>
                      )}

                      {slots.actions && (
                        <div
                          data-slot="data-table-card-actions"
                          className="-my-1 -me-1.5 ms-auto flex max-w-full flex-wrap items-center justify-end gap-1"
                        >
                          <AppCell cell={slots.actions}>
                            {(c) => <c.FlexRender />}
                          </AppCell>
                        </div>
                      )}

                      {slots.badges.length > 0 && slots.actions && (
                        <div
                          data-slot="data-table-card-badges"
                          className={cn(
                            'flex basis-full flex-wrap items-center gap-1.5',
                            slots.select && 'ps-7',
                          )}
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
                        <div key={cell.id} className="min-w-0">
                          <dt className="text-xs text-muted-foreground">
                            {columnLabel(cell.column)}
                          </dt>
                          <dd className="mt-0.5 min-w-0 overflow-hidden text-sm font-medium break-words">
                            <AppCell cell={cell}>
                              {(c) => <c.FlexRender />}
                            </AppCell>
                          </dd>
                        </div>
                      ))}
                    </dl>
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
