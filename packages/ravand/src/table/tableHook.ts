'use client'

import { createTableHook } from '@tanstack/react-table'

import { BooleanCell } from './cells/BooleanCell/BooleanCell'
import { DateCell } from './cells/DateCell/DateCell'
import { LtrCell } from './cells/LtrCell/LtrCell'
import { MoneyCell } from './cells/MoneyCell/MoneyCell'
import { NumberCell } from './cells/NumberCell/NumberCell'
import { StatusCell } from './cells/StatusCell/StatusCell'
import { TextCell } from './cells/TextCell/TextCell'
import { DataTable } from './components/DataTable/DataTable'
import { DataTablePagination } from './components/DataTablePagination/DataTablePagination'
import { DataTableSelectionBar } from './components/DataTableSelectionBar/DataTableSelectionBar'
import { DataTableToolbar } from './components/DataTableToolbar/DataTableToolbar'
import { DataTableViewOptions } from './components/DataTableViewOptions/DataTableViewOptions'
import { DataTableColumnHeader } from './headers/DataTableColumnHeader/DataTableColumnHeader'
import {
  cellContext,
  headerContext,
  ravandTableFeatures,
  tableContext,
} from './tableContexts'

/**
 * Ravand's table defaults, for apps that call `createTableHook` themselves to register more
 * components. Lists are server-side (`manual*`); rows are identified by `id` when they have one,
 * so a selection survives paging.
 *
 * @example
 * export const { useAppTable, createAppColumnHelper } = createTableHook({
 *   ...ravandTableOptions,
 *   cellComponents: { ...ravandTableOptions.cellComponents, PhoneCell },
 * })
 */
export const ravandTableOptions = {
  features: ravandTableFeatures,
  tableContext,
  headerContext,
  cellContext,
  manualPagination: true,
  manualSorting: true,
  getRowId: (row: unknown, index: number) => {
    const id = (row as { id?: unknown } | null)?.id
    return id === undefined || id === null ? String(index) : String(id)
  },
  tableComponents: {
    DataTable,
    DataTableToolbar,
    DataTablePagination,
    DataTableViewOptions,
    DataTableSelectionBar,
  },
  headerComponents: { DataTableColumnHeader },
  cellComponents: {
    TextCell,
    NumberCell,
    MoneyCell,
    DateCell,
    StatusCell,
    BooleanCell,
    LtrCell,
  },
}

// `#__PURE__`: an app that imports only `tableSearch`, a cell or `DataTable` leaves the hook out.
/**
 * TanStack Table v9's `createTableHook` with Ravand's features, defaults and components:
 * `table.DataTable`, `table.DataTableToolbar`, `table.DataTablePagination`,
 * `table.DataTableSelectionBar`, `header.DataTableColumnHeader` and `cell.MoneyCell`, … .
 * For cursor pagination (`pagination: 'cursor'` in `tableSearch`), do not pass cursors to
 * `useAppTable` — pass `cursors={{ next, prev }}` to `<table.DataTablePagination />` instead.
 *
 * @example
 * const col = createAppColumnHelper<Order>()
 * const orderColumns = col.columns([
 *   col.accessor('code', { header: 'کد', cell: ({ getValue }) => getValue() }),
 *   col.accessor('total', { header: 'مبلغ', cell: ({ cell }) => <cell.MoneyCell /> }),
 * ])
 * const table = useAppTable({
 *   ...useTableSearch(route, ordersSearch),
 *   columns: orderColumns,
 *   data: orders.data?.items ?? [],
 *   rowCount: orders.data?.total,
 * })
 * // Cursor list: <table.DataTablePagination cursors={{ next: data?.nextCursor, prev: data?.prevCursor }} />
 */
export const {
  useAppTable,
  createAppColumnHelper,
  useTableContext,
  useHeaderContext,
  useCellContext,
} = /*#__PURE__*/ createTableHook(ravandTableOptions)
