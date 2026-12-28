'use client'

import { Button } from '@bonyad/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import { useIsMobile } from '@bonyad/ui/hooks/use-mobile'
import { IconAdjustmentsHorizontal } from '@tabler/icons-react'

import { useRavandStrings } from '../../../app'
import { columnLabel } from '../../columns/columnLabel'
import { useTableContext } from '../../tableContexts'

/**
 * The «ستون‌ها» ("Columns") menu (shadcn data-table recipe): show or hide each column that can hide.
 * On mobile the button shrinks to its icon. `DataTableToolbar` includes it; use it on its own in a
 * custom bar.
 *
 * @example
 * <table.DataTableViewOptions />
 */
export function DataTableViewOptions() {
  const table = useTableContext()
  const t = useRavandStrings()
  const isMobile = useIsMobile()
  const columns = table
    .getAllLeafColumns()
    .filter((column) => column.getCanHide())
  if (columns.length === 0) return null
  return (
    <DropdownMenu>
      {isMobile ? (
        <DropdownMenuTrigger
          render={
            <Button variant="outline" size="icon" aria-label={t.columns} />
          }
        >
          <IconAdjustmentsHorizontal />
        </DropdownMenuTrigger>
      ) : (
        <DropdownMenuTrigger render={<Button variant="outline" />}>
          <IconAdjustmentsHorizontal data-icon="inline-start" />
          {t.columns}
        </DropdownMenuTrigger>
      )}
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="max-md:mb-1 max-md:border-b max-md:border-border/60 max-md:px-2.5 max-md:pt-0.5 max-md:pb-2.5 max-md:text-center max-md:font-heading max-md:text-sm max-md:font-medium max-md:text-foreground">
            {t.toggleColumns}
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="max-md:hidden" />
          {columns.map((column) => (
            <DropdownMenuCheckboxItem
              key={column.id}
              checked={column.getIsVisible()}
              onCheckedChange={(checked) => column.toggleVisibility(checked)}
            >
              {columnLabel(column)}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
