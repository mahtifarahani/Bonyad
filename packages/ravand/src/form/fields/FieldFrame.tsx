import type { ReactNode } from 'react'

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@bonyad/ui/field'

import { type AgentAccess, agentFieldProps } from '../../app/agentParts'
import type { FieldProps } from '../hooks/useFieldProps/useFieldProps'

/** The options every Ravand field takes besides its control's own props. */
export interface FieldOptions {
  /** The field's label. An asterisk is added when the field is required. */
  label?: ReactNode
  /** Help text under the control. */
  description?: ReactNode
  /** Overrides the required flag derived from the form's zod schema. */
  required?: boolean
  /**
   * What an assistant connected with `createPanelAgent` gets of this field: `private` lets it fill
   * the field and see only whether it is empty, filled or invalid, `readable` also its value,
   * `hidden` nothing.
   * @default 'private'
   */
  agent?: AgentAccess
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
  field: Pick<
    FieldProps<unknown>,
    'id' | 'label' | 'invalid' | 'errorMessage'
  > & {
    value?: unknown
    onChange?: (value: never) => void
  }
  /** Help text under the control. */
  description?: ReactNode
  /** What an assistant gets of the field, as in `FieldOptions`. @default 'private' */
  agent?: AgentAccess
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
export function FieldFrame({
  field,
  description,
  agent,
  children,
}: FieldFrameProps) {
  return (
    <Field
      data-invalid={field.invalid || undefined}
      {...agentFieldProps(field, agent)}
    >
      {field.label != null && (
        <FieldLabel id={`${field.id}-label`} htmlFor={field.id}>
          {field.label}
        </FieldLabel>
      )}
      {children}
      {description && <FieldDescription>{description}</FieldDescription>}
      {field.invalid && <FieldError>{field.errorMessage}</FieldError>}
    </Field>
  )
}
