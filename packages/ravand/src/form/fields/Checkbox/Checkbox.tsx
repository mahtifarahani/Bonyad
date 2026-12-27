import type { ComponentProps } from 'react'

import { Checkbox as UiCheckbox } from '@bonyad/ui/checkbox'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@bonyad/ui/field'

import { agentFieldProps } from '../../../app/agentParts'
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
  agent,
  ...props
}: CheckboxProps) {
  const field = useFieldProps<boolean>({ label, required })
  return (
    <Field
      orientation="horizontal"
      data-invalid={field.invalid || undefined}
      {...agentFieldProps(field, agent)}
    >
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
      />
      <FieldContent>
        <FieldLabel htmlFor={field.id} className="font-normal">
          {field.label}
        </FieldLabel>
        {description && <FieldDescription>{description}</FieldDescription>}
        {field.invalid && <FieldError>{field.errorMessage}</FieldError>}
      </FieldContent>
    </Field>
  )
}
