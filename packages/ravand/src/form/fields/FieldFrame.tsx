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

/**
 * shadcn's TanStack Form markup around one control:
 * `Field` → `FieldLabel` → control → `FieldDescription` → `FieldError`.
 */
export function FieldFrame({
  field,
  description,
  children,
}: {
  field: Pick<FieldProps<unknown>, 'id' | 'label' | 'invalid' | 'errorMessage'>
  description?: ReactNode
  children: ReactNode
}) {
  return (
    <Field data-invalid={field.invalid || undefined}>
      {field.label != null && (
        <FieldLabel htmlFor={field.id}>{field.label}</FieldLabel>
      )}
      {children}
      {description && <FieldDescription>{description}</FieldDescription>}
      {field.invalid && <FieldError>{field.errorMessage}</FieldError>}
    </Field>
  )
}
