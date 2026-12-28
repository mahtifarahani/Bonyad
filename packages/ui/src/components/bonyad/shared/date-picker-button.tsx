'use client'

import type * as React from 'react'
import { cn } from 'tailwind-variants'

import { useLabelFor } from '@/components/bonyad/shared/use-label-for'
import { Button } from '@/components/ui/button'

/**
 * The pickers' button. A button's label replaces its content as its name, so the chosen date (the
 * element with `valueId`) is added to the label.
 */
export function DatePickerButton({
  valueId,
  id,
  className,
  'aria-labelledby': labelledby,
  ...props
}: React.ComponentProps<typeof Button> & { valueId: string | undefined }) {
  const label = props['aria-label']
  const labelFor = useLabelFor(id, !!(labelledby || label))
  const name = labelledby ?? (label ? id : labelFor)
  return (
    <Button
      variant="outline"
      {...props}
      id={id}
      className={cn('text-base md:text-sm', className)}
      aria-labelledby={name && valueId ? `${name} ${valueId}` : labelledby}
    />
  )
}
