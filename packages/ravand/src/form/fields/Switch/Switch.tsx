'use client'

import type { ComponentProps } from 'react'

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@bonyad/ui/field'
import { Switch as UiSwitch } from '@bonyad/ui/switch'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import type { Bound, FieldOptions } from '../FieldFrame'

export type SwitchProps = Omit<
  Bound<ComponentProps<typeof UiSwitch>>,
  'checked' | 'defaultChecked' | 'onCheckedChange'
> &
  FieldOptions

/**
 * shadcn `Switch` with its label beside it → `boolean`, for settings that take effect as a
 * state (on / off). For "I accept" use `Checkbox`.
 *
 * @example
 * <form.AppField name="notify">{(field) => <field.Switch label="ارسال پیامک" />}</form.AppField>
 */
export function Switch({
  label,
  description,
  required = false,
  ...props
}: SwitchProps) {
  const field = useFieldProps<boolean>({
    label,
    description,
    describedBy: props['aria-describedby'],
    required,
  })
  return (
    <Field orientation="horizontal" data-invalid={field.invalid || undefined}>
      <FieldContent>
        <FieldLabel htmlFor={field.id}>{field.label}</FieldLabel>
        {description && (
          <FieldDescription id={`${field.id}-description`}>
            {description}
          </FieldDescription>
        )}
        {field.invalid && (
          <FieldError id={`${field.id}-error`}>{field.errorMessage}</FieldError>
        )}
      </FieldContent>
      <UiSwitch
        {...props}
        id={field.id}
        name={field.name}
        checked={field.value ?? false}
        onCheckedChange={(checked) => {
          field.onChange(checked)
          field.onBlur()
        }}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
      />
    </Field>
  )
}
