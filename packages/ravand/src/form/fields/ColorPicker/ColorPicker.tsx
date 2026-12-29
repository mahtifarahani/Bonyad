'use client'

import type { ComponentProps } from 'react'

import { ColorPicker as UiColorPicker } from '@bonyad/ui/color-picker'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'

export type ColorPickerProps = Bound<ComponentProps<typeof UiColorPicker>> &
  FieldOptions

/**
 * `ColorPicker` as a form field → a hex string, `"#0ea5e9"`. Give the form a starting color: with
 * `''` the picker stands on black until the user picks one.
 *
 * @example
 * <form.AppField name="labelColor">
 *   {(field) => <field.ColorPicker label="رنگ برچسب" />}
 * </form.AppField>
 */
export function ColorPicker({
  label,
  description,
  required,
  ...props
}: ColorPickerProps) {
  const field = useFieldProps<string>({
    label,
    description,
    describedBy: props['aria-describedby'],
    required,
    emptyValue: '',
  })
  return (
    <FieldFrame field={field} description={description}>
      <UiColorPicker
        {...props}
        id={field.id}
        name={field.name}
        value={field.value ?? ''}
        onValueChange={(value) => field.onChange(value)}
        onBlur={field.onBlur}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
      />
    </FieldFrame>
  )
}
