'use client'

import type { ReactNode } from 'react'

import type { RowData } from '@tanstack/react-table'

import { Button } from '@bonyad/ui/button'
import { IconX } from '@tabler/icons-react'
import { useFormatForAria, useHotkey } from '@tanstack/react-hotkeys'
import { cn } from 'tailwind-variants'

import { outsideOverlay, ravandHotkeys, useRavandStrings } from '../../../app'
import { useTableContext } from '../../tableContexts'
import { phoneButtonsClass } from '../../touchTargets'

export interface DataTableSelectionBarProps<TData extends RowData> {
  /** Bulk actions for the selected rows (their original data). */
  children: (rows: TData[], clear: () => void) => ReactNode
}

/**
 * A bar shown while rows are selected (add `selectColumn<Row>()` to the columns): the count, «لغو
 * انتخاب» (also `Escape`), and your bulk actions. `children` gets the selected rows' data and
 * `clear`, which resets the selection. Rows are told apart by their `id`, so a selection survives
 * paging. On a phone it is a bar on the bottom edge, in place of `MainLayout`'s bottom navigation.
 *
 * @example
 * <table.DataTableSelectionBar>
 *   {(rows: Order[], clear) => <BulkDeleteButton orders={rows} onDone={clear} />}
 * </table.DataTableSelectionBar>
 */
export function DataTableSelectionBar<TData extends RowData>({
  children,
}: DataTableSelectionBarProps<TData>) {
  const table = useTableContext<TData>()
  const t = useRavandStrings()
  const formatForAria = useFormatForAria()
  const rows = table.getSelectedRowModel().rows.map((row) => row.original)
  const clear = () => table.resetRowSelection()
  // Not from a text field: there Escape is the field's own (a search box clears itself).
  useHotkey(ravandHotkeys.clearSelection, clear, {
    enabled: () => rows.length > 0 && outsideOverlay(),
    ignoreInputs: true,
    meta: { name: t.clearSelection, group: t.shortcutsList },
  })
  if (rows.length === 0) return null
  return (
    <section
      data-slot="data-table-selection-bar"
      aria-label={t.bulkActions}
      className={cn(
        'flex flex-wrap items-center gap-2 text-sm',
        'md:rounded-xl md:border md:border-primary/20 md:bg-primary/5 md:px-3.5 md:py-2.5 md:shadow-xs md:dark:bg-primary/10',
        // The same bar as `FormActions sticky`. `MainLayout` hides its bottom navigation and leaves
        // room for it meanwhile.
        'max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:border-t max-md:bg-card max-md:px-4 max-md:pt-3 max-md:pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]',
        phoneButtonsClass,
      )}
    >
      <output className="font-medium tabular-nums">
        {t.rowsSelected(rows.length)}
      </output>
      <Button
        variant="ghost"
        size="sm"
        className="max-md:px-0 max-md:has-data-[icon=inline-start]:ps-0"
        onClick={clear}
        aria-keyshortcuts={formatForAria(ravandHotkeys.clearSelection)}
      >
        <IconX data-icon="inline-start" />
        <span className="max-md:sr-only">{t.clearSelection}</span>
      </Button>
      <div className="ms-auto flex flex-wrap items-center gap-2">
        {children(rows, clear)}
      </div>
    </section>
  )
}
