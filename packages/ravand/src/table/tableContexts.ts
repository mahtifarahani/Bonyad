import {
  columnVisibilityFeature,
  createTableHookContexts,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
} from '@tanstack/react-table'

/** The TanStack Table features every Ravand table has. */
export const ravandTableFeatures = tableFeatures({
  rowPaginationFeature,
  rowSortingFeature,
  rowSelectionFeature,
  columnVisibilityFeature,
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
