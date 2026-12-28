'use client'

import type { ReactNode } from 'react'

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@bonyad/ui/field'

import type { FieldProps } from '../hooks/useFieldProps/useFieldProps'

/** The options every Ravand field takes besides its control's own props. */
export interface FieldOptions {
  /** The field's label. An asterisk is added when the field is required. */
  label?: ReactNode
  /** Help text under the control. */
  description?: ReactNode
  /** Overrides the required flag derived from the form's zod schema. */
  required?: boolean
}

/** A control's props minus what the field binding owns. */
export type Bound<P> = Omit<
  P,
  | 'id'
  | 'name'
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'onValueChange'
  | 'onBlur'
  | 'required'
>

export interface FieldFrameProps {
  /** What `useFieldProps` returned. */
  field: Pick<FieldProps<unknown>, 'id' | 'label' | 'invalid' | 'errorMessage'>
  /** Help text under the control. */
  description?: ReactNode
  /** The control, with `id={field.id}` and `aria-invalid`. */
  children: ReactNode
}

/**
 * shadcn's TanStack Form markup around one control:
 * `Field` → `FieldLabel` → control → `FieldDescription` → `FieldError`. Every Ravand field uses it;
 * build your own fields with it too, from what `useFieldProps` returns.
 *
 * @example
 * // modules/Panel/fields/MobileInput.tsx
 * export function MobileInput({ label, description, required }: FieldOptions) {
 *   const field = useFieldProps<string>({ label, required, emptyValue: '' })
 *   return (
 *     <FieldFrame field={field} description={description}>
 *       <Input
 *         id={field.id}
 *         name={field.name}
 *         dir="ltr"
 *         inputMode="tel"
 *         value={field.value ?? ''}
 *         onChange={(e) => field.onChange(toLatinDigits(e.target.value))}
 *         onBlur={field.onBlur}
 *         aria-invalid={field.invalid || undefined}
 *       />
 *     </FieldFrame>
 *   )
 * }
 */
export function FieldFrame({ field, description, children }: FieldFrameProps) {
  return (
    <Field data-invalid={field.invalid || undefined}>
      {field.label != null && (
        <FieldLabel id={`${field.id}-label`} htmlFor={field.id}>
          {field.label}
        </FieldLabel>
      )}
      {children}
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
