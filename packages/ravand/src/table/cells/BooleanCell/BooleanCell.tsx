'use client'

import { IconCheck, IconX } from '@tabler/icons-react'

import { useRavandStrings } from '../../../app'
import { useCellContext } from '../../tableContexts'

/**
 * A boolean as an icon with an accessible «بله» / «خیر» ("Yes" / "No" in English).
 *
 * @example
 * col.accessor('active', { header: 'فعال', cell: ({ cell }) => <cell.BooleanCell /> })
 */
export function BooleanCell({ yes, no }: { yes?: string; no?: string }) {
  const t = useRavandStrings()
  const value = Boolean(useCellContext().getValue())
  const Icon = value ? IconCheck : IconX
  return (
    <span className={value ? 'text-foreground' : 'text-muted-foreground'}>
      <Icon className="size-4" aria-hidden />
      <span className="sr-only">{value ? (yes ?? t.yes) : (no ?? t.no)}</span>
    </span>
  )
}
