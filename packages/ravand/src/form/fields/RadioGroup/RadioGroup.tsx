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

export interface RadioGroupProps extends FieldOptions {
  /** Value → label. */
  options: Record<string, string>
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
    required,
    emptyValue: undefined,
  })
  const invalid = field.invalid || undefined
  return (
    <FieldSet data-invalid={invalid}>
      <FieldLegend variant="label">{field.label}</FieldLegend>
      {description && <FieldDescription>{description}</FieldDescription>}
      <UiRadioGroup
        name={field.name}
        value={field.value ?? null}
        onValueChange={(value) => {
          field.onChange(value as string)
          field.onBlur()
        }}
        disabled={disabled}
        aria-invalid={invalid}
        className={
          orientation === 'horizontal' ? 'flex flex-wrap gap-4' : undefined
        }
      >
        {Object.entries(options).map(([value, text]) => (
          <Field key={value} orientation="horizontal" data-invalid={invalid}>
            <RadioGroupItem
              value={value}
              id={`${field.id}-${value}`}
              aria-invalid={invalid}
            />
            <FieldLabel
              htmlFor={`${field.id}-${value}`}
              className="font-normal"
            >
              {text}
            </FieldLabel>
          </Field>
        ))}
      </UiRadioGroup>
      {field.invalid && <FieldError>{field.errorMessage}</FieldError>}
    </FieldSet>
  )
}
