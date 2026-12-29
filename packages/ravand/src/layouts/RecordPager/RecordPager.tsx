'use client'

import { Button } from '@bonyad/ui/button'
import { useDirection } from '@bonyad/ui/direction'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'
import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react'
import { useFormatForAria, useHotkey } from '@tanstack/react-hotkeys'
import { useQuery, type UseQueryOptions } from '@tanstack/react-query'
import { cn } from 'tailwind-variants'

import { outsideOverlay, ravandHotkeys, useRavandStrings } from '../../app'
import { readRememberedList, saveRememberedList } from './listMemory'

export interface RecordPagerProps {
  /** 1-based position of the current record in the list. */
  index?: number
  /** Total number of matching records in the list. */
  total?: number
  /** Opens the next record (row below in the list; bound to `ArrowRight`). */
  onNext?: () => void
  /** Opens the previous record (row above in the list; bound to `ArrowLeft`). */
  onPrevious?: () => void
  /** Singular name of one record (e.g. «سفارش» / `"order"`), used for default labels and `?`. */
  record?: string
  /** Custom label for the next button and shortcut. */
  nextLabel?: string
  /** Custom label for the previous button and shortcut. */
  previousLabel?: string
  /** Keeps the row's height while the list is still loading so the header does not jump. */
  pending?: boolean
  className?: string
}

/**
 * Previous / next navigation for a record's detail page: two arrow buttons, the position counter
 * («۳ از ۹۴» / `"3 of 94"`), and `ArrowRight` / `ArrowLeft` shortcuts (listed in `?`). Arrows and
 * their shortcuts follow the reading direction: in LTR `ArrowRight` goes next and `ArrowLeft` goes
 * previous; in RTL the arrows flip (`rtl:rotate-180`) and the shortcuts swap so `ArrowLeft` goes
 * next and `ArrowRight` goes previous. Pair it with `useRecordPager` + `useRememberList`, or pass
 * `index`, `total`, `onNext` and `onPrevious` directly.
 *
 * @example
 * const pager = useRecordPager({
 *   list: 'orders',
 *   query: ordersQuery,
 *   isCurrent: (item) => item.id === id,
 *   onOpen: (item) => void navigate({ to: '/orders/$id', params: { id: item.id }, replace: true }),
 * })
 * <TabLayout title={order.code} pager={<RecordPager {...pager} record="سفارش" />} />
 */
export function RecordPager({
  index,
  total,
  onNext,
  onPrevious,
  record,
  nextLabel,
  previousLabel,
  pending = false,
  className,
}: RecordPagerProps) {
  const t = useRavandStrings()
  const isRtl = useDirection() === 'rtl'
  const formatForAria = useFormatForAria()
  const resolvedNextLabel = nextLabel ?? t.nextRecord(record)
  const resolvedPreviousLabel = previousLabel ?? t.previousRecord(record)
  const nextHotkey = isRtl
    ? ravandHotkeys.previousRecord
    : ravandHotkeys.nextRecord
  const previousHotkey = isRtl
    ? ravandHotkeys.nextRecord
    : ravandHotkeys.previousRecord

  useHotkey(nextHotkey, () => onNext?.(), {
    enabled: () => Boolean(onNext) && outsideOverlay(),
    meta: { name: resolvedNextLabel, group: t.shortcutsNavigation },
  })
  useHotkey(previousHotkey, () => onPrevious?.(), {
    enabled: () => Boolean(onPrevious) && outsideOverlay(),
    meta: { name: resolvedPreviousLabel, group: t.shortcutsNavigation },
  })

  if (pending && index === undefined) {
    return (
      <div
        data-slot="record-pager"
        aria-busy="true"
        className={cn('h-10 md:h-8.5', className)}
      />
    )
  }
  if (index === undefined || total === undefined || total <= 0) return null

  return (
    <nav
      data-slot="record-pager"
      aria-label={t.recordNavigation}
      className={cn(
        'inline-flex h-10 items-center gap-1 text-sm text-muted-foreground md:h-8.5',
        className,
      )}
    >
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="max-md:size-10"
              aria-label={resolvedPreviousLabel}
              aria-keyshortcuts={formatForAria(previousHotkey)}
              disabled={!onPrevious}
              onClick={onPrevious}
            >
              <IconArrowLeft className="rtl:rotate-180" />
            </Button>
          }
        />
        <TooltipContent>{resolvedPreviousLabel}</TooltipContent>
      </Tooltip>
      <span
        dir="auto"
        className="min-w-18 px-1 text-center text-xs font-medium whitespace-nowrap tabular-nums"
      >
        {t.recordOf(index, total)}
      </span>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="max-md:size-10"
              aria-label={resolvedNextLabel}
              aria-keyshortcuts={formatForAria(nextHotkey)}
              disabled={!onNext}
              onClick={onNext}
            >
              <IconArrowRight className="rtl:rotate-180" />
            </Button>
          }
        />
        <TooltipContent>{resolvedNextLabel}</TooltipContent>
      </Tooltip>
    </nav>
  )
}

export type RecordPagerItem<TData> = TData extends {
  items: readonly (infer TItem)[]
}
  ? TItem
  : unknown

export interface UseRecordPagerOptions<
  TSearch extends Record<string, unknown>,
  TData,
  TItem = RecordPagerItem<TData>,
> {
  /** The name saved by `useRememberList` on the list page (e.g. `'orders'`). */
  list: string
  /** Fallback search used when the user opened the record directly without visiting the list. */
  fallback?: TSearch
  /** The same query-options factory the list page passes to `useQuery`. */
  // oxlint-disable-next-line typescript/no-explicit-any -- query key & raw response are the caller's own
  query: (search: TSearch) => UseQueryOptions<any, Error, TData, any>
  /** Extracts the page's items from the query data (default: `data.items ?? data.data`). */
  getItems?: (data: TData) => readonly TItem[]
  /** Extracts the total count from the query data (default: `data.total ?? data.meta?.total`). */
  getTotal?: (data: TData) => number
  /** Returns `true` for the currently open record. */
  isCurrent: (item: NoInfer<TItem>) => boolean
  /** Skips rows that do not have a detail page of this kind. */
  canOpen?: (item: NoInfer<TItem>) => boolean
  /** Navigates to the chosen record (use `replace: true` so Back returns to the list). */
  onOpen: (item: NoInfer<TItem>) => void
  /** Query parameter name for the 1-based page number. @default 'page' */
  pageParam?: keyof TSearch & string
  /** Query parameter name for the page size. @default 'pageSize' */
  pageSizeParam?: keyof TSearch & string
  /** Page size used when omitted from the URL search. @default 20 */
  defaultPageSize?: number
}

export interface UseRecordPagerResult {
  index?: number
  total?: number
  onNext?: () => void
  onPrevious?: () => void
  pending: boolean
}

const defaultGetItems = <TItem,>(data: unknown): readonly TItem[] => {
  const value = data as { items?: unknown; data?: unknown } | undefined
  if (Array.isArray(value?.items)) return value.items as TItem[]
  if (Array.isArray(value?.data)) return value.data as TItem[]
  return []
}

const defaultGetTotal = (data: unknown): number => {
  const value = data as
    | { total?: unknown; meta?: { total?: unknown } }
    | undefined
  if (typeof value?.total === 'number') return value.total
  if (typeof value?.meta?.total === 'number') return value.meta.total
  return 0
}

/**
 * Connects `RecordPager` to a remembered list query: reuses the list's cached query with the same
 * sort and filters, crosses page boundaries cleanly, and updates the remembered page when moving
 * past the end or start of a page.
 *
 * @example
 * const pager = useRecordPager({
 *   list: 'orders',
 *   query: ordersQuery,
 *   isCurrent: (item) => item.id === id,
 *   onOpen: (item) => void navigate({ to: '/orders/$id', params: { id: item.id }, replace: true }),
 * })
 * return <TabLayout title={order.code} pager={<RecordPager {...pager} record="سفارش" />} />
 */
export function useRecordPager<
  TSearch extends Record<string, unknown>,
  TData,
  TItem = RecordPagerItem<TData>,
>({
  list,
  fallback,
  query,
  getItems = defaultGetItems,
  getTotal = defaultGetTotal,
  isCurrent,
  canOpen = () => true,
  onOpen,
  pageParam = 'page' as keyof TSearch & string,
  pageSizeParam = 'pageSize' as keyof TSearch & string,
  defaultPageSize = 20,
}: UseRecordPagerOptions<TSearch, TData, TItem>): UseRecordPagerResult {
  const saved = readRememberedList<TSearch>(list) ?? fallback
  const search = saved ?? ({} as TSearch)
  const rawPage = Number(search[pageParam])
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1
  const rawSize = Number(search[pageSizeParam])
  const pageSize =
    Number.isFinite(rawSize) && rawSize > 0 ? rawSize : defaultPageSize

  const disabledQuery = (
    slot: string,
  ): UseQueryOptions<TData, Error, TData> => ({
    queryKey: ['ravand:record-pager:disabled', list, slot],
    queryFn: () => Promise.resolve(undefined as unknown as TData),
    enabled: false,
  })

  const current = useQuery(
    saved ? { ...query(saved), enabled: true } : disabledQuery('current'),
  )
  const items = current.data ? getItems(current.data) : []
  const total = current.data ? getTotal(current.data) : 0
  const pos = items.findIndex(isCurrent)
  const found = pos >= 0

  const after = found ? items.slice(pos + 1).find(canOpen) : undefined
  const before = found
    ? items.slice(0, Math.max(pos, 0)).findLast(canOpen)
    : undefined

  const needNext = Boolean(saved && found && !after && page * pageSize < total)
  const needPrevious = Boolean(saved && found && !before && page > 1)

  const nextPage = useQuery(
    needNext
      ? { ...query({ ...saved!, [pageParam]: page + 1 }), enabled: true }
      : disabledQuery('next'),
  )
  const previousPage = useQuery(
    needPrevious
      ? { ...query({ ...saved!, [pageParam]: page - 1 }), enabled: true }
      : disabledQuery('previous'),
  )

  const next =
    after ?? (nextPage.data ? getItems(nextPage.data).find(canOpen) : undefined)
  const previous =
    before ??
    (previousPage.data
      ? getItems(previousPage.data).findLast(canOpen)
      : undefined)

  const open = (item: TItem, itemPage: number) => {
    saveRememberedList(list, { ...search, [pageParam]: itemPage })
    onOpen(item)
  }

  return {
    pending: Boolean(saved) && current.isPending,
    index: found ? (page - 1) * pageSize + pos + 1 : undefined,
    total: found ? total : undefined,
    onNext: next ? () => open(next, after ? page : page + 1) : undefined,
    onPrevious: previous
      ? () => open(previous, before ? page : page - 1)
      : undefined,
  }
}
