import type { ComponentProps } from 'react'

import { Textarea as UiTextarea } from '@bonyad/ui/textarea'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'

export type TextareaProps = Bound<ComponentProps<typeof UiTextarea>> &
  FieldOptions

/**
 * shadcn `Textarea` as a form field → `string`. Other props go to the `Textarea`.
 *
 * @example
 * <form.AppField name="note">{(field) => <field.Textarea label="توضیحات" />}</form.AppField>
 */
export function Textarea({
  label,
  description,
  required,
  agent,
  ...props
}: TextareaProps) {
  const field = useFieldProps<string>({ label, required, emptyValue: '' })
  return (
    <FieldFrame field={field} description={description} agent={agent}>
      <UiTextarea
        {...props}
        id={field.id}
        name={field.name}
        value={field.value ?? ''}
        onChange={(e) => field.onChange(e.target.value)}
        onBlur={field.onBlur}
        aria-invalid={field.invalid || undefined}
      />
    </FieldFrame>
  )
}
