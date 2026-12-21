import { IconCheck, IconX } from '@tabler/icons-react'

import { useCellContext } from '../../tableContexts'

/**
 * A boolean as an icon with an accessible «بله» / «خیر».
 *
 * @example
 * col.accessor('active', { header: 'فعال', cell: ({ cell }) => <cell.BooleanCell /> })
 */
export function BooleanCell({
  yes = 'بله',
  no = 'خیر',
}: {
  yes?: string
  no?: string
}) {
  const value = Boolean(useCellContext().getValue())
  const Icon = value ? IconCheck : IconX
  return (
    <span className={value ? 'text-foreground' : 'text-muted-foreground'}>
      <Icon className="size-4" aria-hidden />
      <span className="sr-only">{value ? yes : no}</span>
    </span>
  )
}
