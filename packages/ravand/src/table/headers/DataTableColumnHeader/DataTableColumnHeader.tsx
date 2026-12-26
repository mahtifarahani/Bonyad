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
 * list made with `tableSearch`, `DataTable` renders this automatically for any plain string
 * `header` whose column id is in `tableSearch`'s `sort` list (so the title is written once and
 * reused in mobile cards, the card sort menu and the Columns menu). Use `<header.DataTableColumnHeader />`
 * directly only for custom JSX headers, and pair it with `meta: { label }`.
 *
 * @example
 * // Recommended for plain titles (DataTable wraps it automatically when 'total' is in `sort`):
 * col.accessor('total', {
 *   header: 'مبلغ',
 *   cell: ({ cell }) => <cell.MoneyCell />,
 * })
 * // Custom JSX header:
 * col.accessor('total', {
 *   header: ({ header }) => <header.DataTableColumnHeader title={<span>مبلغ</span>} />,
 *   cell: ({ cell }) => <cell.MoneyCell />,
 *   meta: { label: 'مبلغ' },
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
            // The padding equals the negative margin, so the title lines up with the cells.
            className="-ms-2 h-8 px-2 text-xs data-popup-open:bg-accent"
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
