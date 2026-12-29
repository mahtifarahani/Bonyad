'use client'

import {
  columnVisibilityFeature,
  createTableHookContexts,
  metaHelper,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
} from '@tanstack/react-table'

/**
 * Where a column appears when `DataTable` renders in card mode:
 * - `'title'`: primary heading of the card (defaults to the first visible data column).
 * - `'subtitle'`: secondary line under the title.
 * - `'badge'`: trailing header slot (ideal for `StatusCell`).
 * - `'field'`: label/value cell in the card's detail grid (default for other columns).
 * - `'hidden'`: omitted in card mode while staying visible in the table.
 *
 * @example
 * col.accessor('status', {
 *   header: 'وضعیت',
 *   cell: ({ cell }) => <cell.StatusCell labels={LABELS} colors={COLORS} />,
 *   meta: { card: 'badge' },
 * })
 */
export type DataTableCardRole =
  | 'title'
  | 'subtitle'
  | 'badge'
  | 'field'
  | 'hidden'

/**
 * Metadata Ravand reads from `columnDef.meta` (typed via TanStack Table v9's `columnMeta` slot).
 *
 * @example
 * col.accessor('total', {
 *   header: ({ header }) => <header.DataTableColumnHeader title={<Rial />} />, // not plain text: needs `label`
 *   cell: ({ cell }) => <cell.MoneyCell />,
 *   meta: {
 *     label: 'مبلغ',
 *     card: 'field',
 *     align: 'end',
 *     hideBelow: 'md',
 *     cardFullWidth: true,
 *   },
 * })
 */
export interface RavandColumnMeta {
  /** The column's name in column menus, card field labels and the mobile sort selector. */
  label?: string
  /** Its place on a mobile card (`'title' | 'subtitle' | 'badge' | 'field' | 'hidden'`). */
  card?: DataTableCardRole
  /** Text and header alignment in table mode (`'start'` by default; `'end'` for numeric columns). */
  align?: 'start' | 'end'
  /**
   * Hide the column in table mode while the table itself (not the screen) is narrower than 672px
   * (`'md'`), 768px (`'lg'`) or 896px (`'xl'`). `'md'` stays visible on tablets; `'lg'` and `'xl'`
   * show from a 1280px laptop with the sidebar open.
   */
  hideBelow?: 'md' | 'lg' | 'xl'
  /**
   * Give this field the full width of a mobile card, across both columns of its field grid. For
   * wide values that wrap badly in half a card, such as a deposit and a monthly rent together.
   */
  cardFullWidth?: boolean
  [key: string]: unknown
}

/** The TanStack Table features every Ravand table has. */
export const ravandTableFeatures = tableFeatures({
  rowPaginationFeature,
  rowSortingFeature,
  rowSelectionFeature,
  columnVisibilityFeature,
  columnMeta: metaHelper<RavandColumnMeta>(),
})

export type RavandTableFeatures = typeof ravandTableFeatures

/**
 * Contexts shared by Ravand's registered table, header and cell components. Kept apart from
 * `tableHook.ts` so the components can read them without importing the factory that registers
 * them (TanStack's advice: a cycle there breaks Vite HMR).
 */
export const {
  tableContext,
  headerContext,
  cellContext,
  useTableContext,
  useHeaderContext,
  useCellContext,
} = createTableHookContexts<RavandTableFeatures>()
