import type { ComponentProps } from 'react'

import { cn } from 'tailwind-variants'

export type FieldRowProps = ComponentProps<'div'>

/**
 * Fields side by side, with a button or a short text beside them. The controls stay on one line when
 * a field shows its error or description below: the row is aligned at the top, and what has no label
 * of its own (a delete button, a line total) is moved down by a label's height to sit beside the
 * controls. Never align fields with `items-end`: one error then pushes the other fields down.
 *
 * @example
 * <FieldRow>
 *   <form.AppField name={`items[${i}].qty`}>
 *     {(field) => <field.NumberInput label="تعداد" min={1} />}
 *   </form.AppField>
 *   <Button type="button" variant="ghost" size="icon" aria-label="حذف ردیف">
 *     <IconTrash />
 *   </Button>
 * </FieldRow>
 */
export function FieldRow({ className, ...props }: FieldRowProps) {
  return (
    <div
      data-slot="field-row"
      className={cn(
        'flex items-start gap-2',
        // `FieldLabel`'s line (text-sm leading-snug) and `Field`'s gap-3 under it.
        '[&>:not([data-slot=field-row],:has([data-slot=field-label]))]:mt-[calc(var(--text-sm)*var(--leading-snug)+--spacing(3))]',
        className,
      )}
      {...props}
    />
  )
}
