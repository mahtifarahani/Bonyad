import type { ReactNode } from 'react'

import { Button } from '@bonyad/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import {
  IconArrowDown,
  IconArrowUp,
  IconArrowsSort,
  IconEyeOff,
} from '@tabler/icons-react'

import { useRavandStrings } from '../../../app'
import { getTableSearch } from '../../search/useTableSearch/useTableSearch'
import { useHeaderContext } from '../../tableContexts'

/**
 * A column title with a sort menu (shadcn data-table recipe): ascending, descending, hide. On a
 * list made with `tableSearch`, the menu appears only for fields in its `sort` list; otherwise
 * for every sortable column.
 *
 * @example
 * col.accessor('total', {
 *   header: ({ header }) => <header.DataTableColumnHeader title="مبلغ" />,
 *   cell: ({ cell }) => <cell.MoneyCell />,
 * })
 */
export function DataTableColumnHeader({ title }: { title: ReactNode }) {
  const header = useHeaderContext()
  const t = useRavandStrings()
  const { column } = header
  const search = getTableSearch(header.getContext().table)
  const canSort = search ? search.sort.includes(column.id) : column.getCanSort()
  if (!canSort) return <>{title}</>

  const sorted = column.getIsSorted()
  const Icon =
    sorted === 'asc'
      ? IconArrowUp
      : sorted === 'desc'
        ? IconArrowDown
        : IconArrowsSort
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className="-ms-2 h-8 data-popup-open:bg-accent"
            aria-label={
              typeof title === 'string'
                ? t.sortButtonLabel(title, sorted)
                : undefined
            }
          />
        }
      >
        <span>{title}</span>
        <Icon
          data-icon="inline-end"
          className={sorted ? undefined : 'text-muted-foreground'}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
          <IconArrowUp />
          {t.sortAscending}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
          <IconArrowDown />
          {t.sortDescending}
        </DropdownMenuItem>
        {column.getCanHide() && (
          <DropdownMenuItem onClick={() => column.toggleVisibility(false)}>
            <IconEyeOff />
            {t.hideColumn}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
