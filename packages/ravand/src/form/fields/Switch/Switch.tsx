import type { ComponentProps } from 'react'

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@bonyad/ui/field'
import { Switch as UiSwitch } from '@bonyad/ui/switch'

import { agentFieldProps } from '../../../app/agentParts'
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
  agent,
  ...props
}: SwitchProps) {
  const field = useFieldProps<boolean>({ label, required })
  return (
    <Field
      orientation="horizontal"
      data-invalid={field.invalid || undefined}
      {...agentFieldProps(field, agent)}
    >
      <FieldContent>
        <FieldLabel htmlFor={field.id}>{field.label}</FieldLabel>
        {description && <FieldDescription>{description}</FieldDescription>}
        {field.invalid && <FieldError>{field.errorMessage}</FieldError>}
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
      />
    </Field>
  )
}
