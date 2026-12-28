'use client'

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@bonyad/ui/field'
import { Slider as UiSlider } from '@bonyad/ui/slider'

import { useRavandStrings } from '../../../app'
import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import type { FieldOptions } from '../FieldFrame'

export interface SliderProps extends FieldOptions {
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  /** How the current value is shown next to the label. @default the number in the panel's digits */
  format?: (value: number) => string
}

/**
 * shadcn `Slider` with the current value next to the label → `number`.
 *
 * @example
 * <form.AppField name="discount">
 *   {(field) => <field.Slider label="تخفیف" max={50} format={(v) => `${formatNumber(v)}٪`} />}
 * </form.AppField>
 */
export function Slider({
  label,
  description,
  required,
  min = 0,
  max = 100,
  step = 1,
  disabled,
  format,
}: SliderProps) {
  const t = useRavandStrings()
  const field = useFieldProps<number>({ label, description, required })
  const value = field.value ?? min
  const labelId = `${field.id}-label`
  return (
    <Field data-invalid={field.invalid || undefined}>
      <div className="flex items-center justify-between gap-2">
        <FieldLabel id={labelId} htmlFor={field.id}>
          {field.label}
        </FieldLabel>
        <output
          htmlFor={field.id}
          className="text-sm text-muted-foreground tabular-nums"
        >
          {format ? format(value) : t.formatNumber(value)}
        </output>
      </div>
      <UiSlider
        id={field.id}
        name={field.name}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        // An array: shadcn's Slider draws one thumb per value (a bare number would draw two).
        value={[value]}
        onValueChange={(next) =>
          field.onChange(Array.isArray(next) ? next[0] : next)
        }
        onValueCommit={() => field.onBlur()}
        aria-labelledby={labelId}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
      />
      {description && (
        <FieldDescription id={`${field.id}-description`}>
          {description}
        </FieldDescription>
      )}
      {field.invalid && (
        <FieldError id={`${field.id}-error`}>{field.errorMessage}</FieldError>
      )}
    </Field>
  )
}
