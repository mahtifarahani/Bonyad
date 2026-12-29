'use client'

import type { ComponentProps } from 'react'

import { Checkbox as UiCheckbox } from '@bonyad/ui/checkbox'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@bonyad/ui/field'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import type { Bound, FieldOptions } from '../FieldFrame'

export type CheckboxProps = Omit<
  Bound<ComponentProps<typeof UiCheckbox>>,
  'checked' | 'defaultChecked' | 'onCheckedChange'
> &
  FieldOptions

/**
 * shadcn `Checkbox` with its label beside it → `boolean`. A boolean is never "required" from the
 * schema; pass `required` for an "I accept" box.
 *
 * @example
 * <form.AppField name="active">{(field) => <field.Checkbox label="فعال" />}</form.AppField>
 */
export function Checkbox({
  label,
  description,
  required = false,
  ...props
}: CheckboxProps) {
  const field = useFieldProps<boolean>({
    label,
    description,
    describedBy: props['aria-describedby'],
    required,
  })
  return (
    <Field orientation="horizontal" data-invalid={field.invalid || undefined}>
      <UiCheckbox
        {...props}
        id={field.id}
        name={field.name}
        checked={field.value ?? false}
        onCheckedChange={(checked) => {
          field.onChange(checked === true)
          field.onBlur()
        }}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
      />
      <FieldContent>
        <FieldLabel htmlFor={field.id} className="font-normal">
          {field.label}
        </FieldLabel>
        {description && (
          <FieldDescription id={`${field.id}-description`}>
            {description}
          </FieldDescription>
        )}
        {field.invalid && (
          <FieldError id={`${field.id}-error`}>{field.errorMessage}</FieldError>
        )}
      </FieldContent>
    </Field>
  )
}
