'use client'

import { type ReactNode, useRef } from 'react'

import { useIsMobile } from '@bonyad/ui/hooks/use-mobile'
import { useHotkey } from '@tanstack/react-hotkeys'

import { outsideOverlay, ravandHotkeys, useRavandStrings } from '../../../app'
import { countActiveFilters } from '../../search/filterValues/filterValues'
import { getTableSearch } from '../../search/useTableSearch/useTableSearch'
import { useTableContext } from '../../tableContexts'
import { DataTableViewOptions } from '../DataTableViewOptions/DataTableViewOptions'
import { FilterChips } from './FilterChips'
import { FilterControl } from './FilterControl'
import { FilterDrawer } from './FilterDrawer'

/** `{ value, onValueChange }` for one filter, to spread on any `@bonyad/ui` input. */
export type FilterBinding = (key: string) => {
  value: unknown
  onValueChange: (value: unknown) => void
}

export interface DataTableToolbarProps {
  /**
   * **Replaces** the generated filters. Receives `bind(key)` (`{ value, onValueChange }` for any
   * input) and `filters` (the generated controls, so you can render `{filters}` next to your own
   * custom control instead of losing them). The chips, «Clear filters» and the column menu stay. On
   * mobile they move into the filter drawer. For one more button, use `actions`.
   */
  children?: (bind: FilterBinding, filters: ReactNode) => ReactNode
  /** Extra content at the inline end, before the column menu (e.g. an export button). */
  actions?: ReactNode
  /** Show the column-visibility menu. @default true */
  viewOptions?: boolean
}

/**
 * The filter bar above a list (shadcn data-table recipe), built from the list's `tableSearch`
 * schema: a debounced search box for text, `Select` for enums, booleans and string filters with
 * options (with a search box past ten of them), a faceted multi-select for arrays, `NumberInput` for numbers and a Jalali
 * `DateRangePicker` for `dateRange()`. Active filters show below as removable chips with «پاک کردن
 * فیلترها» ("Clear filters"). On mobile the search box stays in the bar and the other filters move
 * into a bottom drawer. Every change updates the URL and goes back to the first page. `/` jumps to
 * the search box (the first `type="search"` input in the bar, yours too).
 * Passing `children` **replaces** the generated filters; render the second argument (`filters`) to
 * keep them next to a custom control. The chips stay either way.
 *
 * @example
 * <table.DataTableToolbar />
 * // keep generated filters and add one custom control:
 * <table.DataTableToolbar>
 *   {(bind, filters) => (
 *     <>
 *       {filters}
 *       <Switch aria-label="فقط فعال‌ها" checked={!!bind('active').value} … />
 *     </>
 *   )}
 * </table.DataTableToolbar>
 */
export function DataTableToolbar({
  children,
  actions,
  viewOptions = true,
}: DataTableToolbarProps) {
  const table = useTableContext()
  const isMobile = useIsMobile()
  const t = useRavandStrings()
  const ref = useRef<HTMLDivElement>(null)
  const search = getTableSearch(table)
  const searchBox = () =>
    ref.current?.querySelector<HTMLInputElement>('input[type="search"]')
  useHotkey(
    ravandHotkeys.focusSearch,
    () => {
      searchBox()?.focus()
      searchBox()?.select()
    },
    {
      enabled: () => !!searchBox() && outsideOverlay(),
      meta: { name: t.focusSearch, group: t.shortcutsList },
    },
  )
  const bind: FilterBinding = (key) => ({
    value: search?.search[key],
    onValueChange: (value) => search?.setFilter(key, value),
  })
  const filters = (search?.filters ?? []).filter((filter) => !filter.hidden)
  const end = (
    <>
      {actions}
      {viewOptions && <DataTableViewOptions />}
    </>
  )

  if (isMobile) {
    // The first text filter stays in the bar; the rest go into the drawer.
    const primary = children
      ? undefined
      : filters.find((filter) => filter.kind === 'text')
    const secondary = filters.filter((filter) => filter !== primary)
    const totalCount =
      search?.pagination === 'offset' ? table.options.rowCount : undefined
    return (
      <div
        ref={ref}
        data-slot="data-table-toolbar"
        className="flex flex-col gap-2.5"
      >
        <div className="flex flex-wrap items-center gap-2">
          {primary && (
            // Beside a wide action the search box keeps its room, and the action takes the next line.
            <div className="min-w-40 flex-1">
              <FilterControl
                filter={primary}
                {...bind(primary.key)}
                fullWidth
              />
            </div>
          )}
          {search && (children || secondary.length > 0) ? (
            <FilterDrawer
              search={search}
              filters={secondary}
              activeCount={countActiveFilters(
                children ? filters : secondary,
                search.search,
              )}
              bind={bind}
              totalCount={totalCount}
            >
              {children}
            </FilterDrawer>
          ) : (
            !search && children?.(bind, null)
          )}
          <div className="ms-auto flex items-center gap-2">{end}</div>
        </div>
        {search && <FilterChips search={search} />}
      </div>
    )
  }

  const generated = filters.map((filter) => (
    <FilterControl key={filter.key} filter={filter} {...bind(filter.key)} />
  ))

  return (
    <div
      ref={ref}
      data-slot="data-table-toolbar"
      className="flex flex-col gap-2.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          {children ? children(bind, generated) : generated}
        </div>
        {(actions || viewOptions) && (
          <div className="flex shrink-0 items-center gap-2">{end}</div>
        )}
      </div>
      {search && <FilterChips search={search} />}
    </div>
  )
}
