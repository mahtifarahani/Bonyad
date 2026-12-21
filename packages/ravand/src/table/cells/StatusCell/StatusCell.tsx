import type { ComponentProps } from 'react'

import { Badge } from '@bonyad/ui/badge'

import { useCellContext } from '../../tableContexts'
import { EMPTY_CELL, isEmptyValue } from '../TextCell/TextCell'

type BadgeVariant = NonNullable<ComponentProps<typeof Badge>['variant']>

/**
 * A status as a shadcn `Badge`: the label from `labels`, the variant from `variants` (Bonyad has
 * no status colours; use `default`, `secondary`, `destructive` or `outline`).
 *
 * @example
 * col.accessor('status', {
 *   header: 'وضعیت',
 *   cell: ({ cell }) => (
 *     <cell.StatusCell labels={ORDER_STATUS_LABELS} variants={ORDER_STATUS_VARIANTS} />
 *   ),
 * })
 */
export function StatusCell({
  labels,
  variants,
}: {
  labels: Record<string, string>
  variants?: Partial<Record<string, BadgeVariant>>
}) {
  const value = useCellContext().getValue()
  if (isEmptyValue(value)) return <>{EMPTY_CELL}</>
  const key = String(value)
  return (
    <Badge variant={variants?.[key] ?? 'outline'}>{labels[key] ?? key}</Badge>
  )
}
