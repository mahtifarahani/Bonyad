'use client'

import {
  SegmentedControlItem,
  SegmentedControl as UiSegmentedControl,
  type SegmentedControlProps as UiSegmentedControlProps,
} from '@bonyad/ui/segmented-control'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'
import { type SelectOptions, toOptionList } from '../options'

export interface SegmentedControlProps
  extends FieldOptions, Bound<Omit<UiSegmentedControlProps, 'children'>> {
  /** Value → label, or a list of `{ value, label, disabled }`. */
  options: SelectOptions
}

/**
 * `@bonyad/ui` `SegmentedControl` in a `Field` → `string | undefined`.
 *
 * @example
 * <form.AppField name="billing">
 *   {(field) => (
 *     <field.SegmentedControl
 *       label="دورهٔ پرداخت"
 *       options={{ monthly: 'ماهانه', yearly: 'سالانه' }}
 *     />
 *   )}
 * </form.AppField>
 */
export function SegmentedControl({
  label,
  description,
  required,
  options,
  ...props
}: SegmentedControlProps) {
  const field = useFieldProps<string | undefined>({
    label,
    description,
    describedBy: props['aria-describedby'],
    required,
    emptyValue: undefined,
  })
  return (
    <FieldFrame field={field} description={description}>
      <UiSegmentedControl
        {...props}
        id={field.id}
        name={field.name}
        required={required}
        aria-labelledby={field.label != null ? `${field.id}-label` : undefined}
        value={field.value ?? null}
        onValueChange={(value) => {
          field.onChange(value ?? undefined)
          field.onBlur()
        }}
        onBlur={field.onBlur}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
      >
        {toOptionList(options).map((option) => (
          <SegmentedControlItem
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </SegmentedControlItem>
        ))}
      </UiSegmentedControl>
    </FieldFrame>
  )
}
