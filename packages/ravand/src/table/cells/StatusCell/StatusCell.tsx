'use client'

import type { ComponentProps } from 'react'

import { Badge } from '@bonyad/ui/badge'

import { useCellContext } from '../../tableContexts'
import { EMPTY_CELL, isEmptyValue } from '../TextCell/TextCell'

type BadgeProps = ComponentProps<typeof Badge>

/**
 * A status as a shadcn `Badge`: the label from `labels`, the colour from `colors`, by meaning:
 * `success` done or approved, `warning` needs attention, `info` in progress, `destructive` failed,
 * `secondary` no meaning. `variants` changes the badge's shape per status; the default is the soft
 * `secondary` with a colour and `outline` without one.
 *
 * @example
 * col.accessor('status', {
 *   header: 'وضعیت',
 *   cell: ({ cell }) => (
 *     <cell.StatusCell labels={ORDER_STATUS_LABELS} colors={ORDER_STATUS_COLORS} />
 *   ),
 * })
 */
export function StatusCell({
  labels,
  colors,
  variants,
}: {
  labels: Record<string, string>
  colors?: Partial<Record<string, BadgeProps['color']>>
  variants?: Partial<Record<string, BadgeProps['variant']>>
}) {
  const value = useCellContext().getValue()
  if (isEmptyValue(value)) return <>{EMPTY_CELL}</>
  const key = String(value)
  const color = colors?.[key]
  return (
    <Badge
      variant={variants?.[key] ?? (color ? 'secondary' : 'outline')}
      color={color}
    >
      {labels[key] ?? key}
    </Badge>
  )
}
