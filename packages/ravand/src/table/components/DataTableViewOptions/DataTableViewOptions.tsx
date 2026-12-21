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
          <DropdownMenuLabel>{t.toggleColumns}</DropdownMenuLabel>
          <DropdownMenuSeparator />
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
