'use client'

// @bonyad/ravand/table — TanStack Table v9 (createTableHook) with shadcn's data-table parts and
// the list's state (filters, sort, paging) in the URL.
export { BooleanCell } from './cells/BooleanCell/BooleanCell'
export { DateCell } from './cells/DateCell/DateCell'
export { LtrCell, type LtrCellProps } from './cells/LtrCell/LtrCell'
export { MoneyCell } from './cells/MoneyCell/MoneyCell'
export { NumberCell } from './cells/NumberCell/NumberCell'
export { StatusCell } from './cells/StatusCell/StatusCell'
export { TextCell, type TextCellProps } from './cells/TextCell/TextCell'
export {
  actionsColumn,
  type ActionsColumnOptions,
  RowAction,
  type RowActionProps,
  RowActions,
  type RowActionsProps,
} from './columns/actionsColumn/actionsColumn'
export { selectColumn } from './columns/selectColumn/selectColumn'
export {
  DataTable,
  type DataTableLayout,
  type DataTableProps,
  type DataTableQuery,
} from './components/DataTable/DataTable'
export {
  type DataTableCursors,
  type DataTableLoadMore,
  DataTablePagination,
  type DataTablePaginationProps,
} from './components/DataTablePagination/DataTablePagination'
export {
  DataTableSelectionBar,
  type DataTableSelectionBarProps,
} from './components/DataTableSelectionBar/DataTableSelectionBar'
export {
  DataTableToolbar,
  type DataTableToolbarProps,
  type FilterBinding,
} from './components/DataTableToolbar/DataTableToolbar'
export { DataTableViewOptions } from './components/DataTableViewOptions/DataTableViewOptions'
export { DataTableColumnHeader } from './headers/DataTableColumnHeader/DataTableColumnHeader'
export {
  dateRange,
  type FilterDef,
  type FilterKind,
  type FilterMeta,
  formatDateRange,
  type Pagination,
  parseDateRange,
  tableSearch,
  type TableSearchOptions,
  tableSearchMiddlewares,
  type TableSearchSchema,
} from './search/tableSearch/tableSearch'
export {
  type TableSearchController,
  type TableSearchRoute,
  useTableSearch,
  type UseTableSearchOptions,
} from './search/useTableSearch/useTableSearch'
export {
  createAppColumnHelper,
  ravandTableOptions,
  useAppTable,
  useCellContext,
  useHeaderContext,
  useTableContext,
} from './tableHook'
export {
  type DataTableCardRole,
  type RavandColumnMeta,
  ravandTableFeatures,
  type RavandTableFeatures,
} from './tableContexts'
