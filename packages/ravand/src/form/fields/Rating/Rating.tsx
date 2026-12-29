'use client'

import {
  Rating as UiRating,
  type RatingProps as UiRatingProps,
} from '@bonyad/ui/rating'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'

export interface RatingProps
  extends FieldOptions, Bound<Omit<UiRatingProps, 'children'>> {}

/**
 * `@bonyad/ui` `Rating` in a `Field` → `number | null`.
 *
 * @example
 * <form.AppField name="rating">
 *   {(field) => <field.Rating label="امتیاز" />}
 * </form.AppField>
 */
export function Rating({
  label,
  description,
  required,
  ...props
}: RatingProps) {
  const field = useFieldProps<number | null>({
    label,
    description,
    describedBy: props['aria-describedby'],
    required,
    emptyValue: null,
  })
  return (
    <FieldFrame field={field} description={description}>
      <UiRating
        {...props}
        id={field.id}
        name={field.name}
        required={required}
        aria-labelledby={field.label != null ? `${field.id}-label` : undefined}
        value={field.value ?? null}
        onValueChange={(value) => {
          field.onChange(value)
          field.onBlur()
        }}
        onBlur={field.onBlur}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
      />
    </FieldFrame>
  )
}
