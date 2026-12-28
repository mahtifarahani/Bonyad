'use client'

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@bonyad/ui/field'
import {
  RadioGroupItem,
  RadioGroup as UiRadioGroup,
} from '@bonyad/ui/radio-group'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import type { FieldOptions } from '../FieldFrame'
import { type SelectOptions, toOptionList } from '../options'

export interface RadioGroupProps extends FieldOptions {
  /** Value → label, or a list of `{ value, label, disabled }` (numeric ids, a disabled option). */
  options: SelectOptions
  disabled?: boolean
  orientation?: 'vertical' | 'horizontal'
}

/**
 * shadcn `RadioGroup` in a `FieldSet`, one option per value → `string`, `undefined` when empty.
 *
 * @example
 * <form.AppField name="shipping">
 *   {(field) => <field.RadioGroup label="روش ارسال" options={SHIPPING_LABELS} />}
 * </form.AppField>
 *
 * @example
 * // One option that can't be picked now
 * <field.RadioGroup
 *   label="روش ارسال"
 *   options={[
 *     { value: 'courier', label: 'پیک' },
 *     { value: 'center', label: 'تحویل در مرکز', disabled: true },
 *   ]}
 * />
 */
export function RadioGroup({
  label,
  description,
  required,
  options,
  disabled,
  orientation = 'vertical',
}: RadioGroupProps) {
  const field = useFieldProps<string | undefined>({
    label,
    description,
    required,
    emptyValue: undefined,
  })
  const invalid = field.invalid || undefined
  return (
    <FieldSet data-invalid={invalid}>
      <FieldLegend variant="label">{field.label}</FieldLegend>
      {description && (
        <FieldDescription id={`${field.id}-description`}>
          {description}
        </FieldDescription>
      )}
      <UiRadioGroup
        name={field.name}
        value={field.value ?? null}
        onValueChange={(value) => {
          field.onChange(value as string)
          field.onBlur()
        }}
        disabled={disabled}
        aria-invalid={invalid}
        aria-describedby={field.describedBy}
        className={
          orientation === 'horizontal' ? 'flex flex-wrap gap-4' : undefined
        }
      >
        {toOptionList(options).map((option) => (
          <Field
            key={option.value}
            orientation="horizontal"
            data-invalid={invalid}
            data-disabled={option.disabled || undefined}
          >
            <RadioGroupItem
              value={option.value}
              disabled={option.disabled}
              id={`${field.id}-${option.value}`}
              aria-invalid={invalid}
            />
            <FieldLabel
              htmlFor={`${field.id}-${option.value}`}
              className="font-normal"
            >
              {option.label}
            </FieldLabel>
          </Field>
        ))}
      </UiRadioGroup>
      {field.invalid && (
        <FieldError id={`${field.id}-error`}>{field.errorMessage}</FieldError>
      )}
    </FieldSet>
  )
}
