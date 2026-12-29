'use client'

import { type ReactNode, useEffect, useId } from 'react'

import * as z from 'zod'

import { rememberFieldLabel } from '../../fields/fieldLabels'
import { schemaAt } from '../../fields/schemaAt'
import { useFieldContext } from '../../formContext'
import { useFieldError } from '../useFieldError/useFieldError'

export interface UseFieldPropsOptions<TValue = unknown> {
  /** The field's label; returned with a required asterisk when the field is required. */
  label?: ReactNode
  /** Help text under the control; when present, `describedBy` includes `${id}-description`. */
  description?: ReactNode
  /** Caller-provided `aria-describedby` to merge with the description and error ids. */
  describedBy?: string
  /** Overrides the required flag derived from the form's zod schema. */
  required?: boolean
  /**
   * What the control reports when it is empty (`''`, `[]`, `null`…). A field is not required when
   * the schema accepts this value. Without it `''`, `[]` and `false` are tried.
   */
  emptyValue?: TValue
}

/** What `useFieldProps` returns: everything a control needs to be a form field. */
export interface FieldProps<TValue> {
  /** A unique id for the control, for `FieldLabel htmlFor`. */
  id: string
  name: string
  value: TValue
  onChange: (value: TValue) => void
  onBlur: () => void
  /** The first error, once the field is touched or the form submitted. */
  errorMessage: string | undefined
  /** `true` while `errorMessage` is shown: set `data-invalid` on `Field`, `aria-invalid` on the control. */
  invalid: boolean
  /** Space-separated ids for `aria-describedby` (description, error, and any caller-provided ids). */
  describedBy: string | undefined
  /** From the `required` option, else from the form's zod schema. */
  required: boolean
  /** The `label` option, with an asterisk when `required`. */
  label: ReactNode
}

/**
 * Wires a control to the current TanStack Form field: id, value, change and blur handlers, the
 * error, the required flag and the label (with its asterisk). Use it to build app fields inside
 * `FieldFrame` (shadcn's `Field` markup), then register them with `ravandForm.extendForm({ fieldComponents })`.
 *
 * A field is required when the form's zod schema (`validators.onChange`, else `onSubmit`) rejects
 * an empty value: `z.string().min(1)`, `z.enum(…)` and `z.number()` are required; `z.string()`
 * (accepts `''`), `z.array(…)` (accepts `[]`) and anything optional or nullable are not.
 *
 * @example
 * // modules/Panel/fields/MobileInput.tsx
 * export function MobileInput({ label }: { label: string }) {
 *   const field = useFieldProps<string>({ label })
 *   return (
 *     <FieldFrame field={field}>
 *       <Input
 *         id={field.id}
 *         name={field.name}
 *         dir="ltr"
 *         inputMode="tel"
 *         value={field.value ?? ''}
 *         onChange={(e) => field.onChange(toLatinDigits(e.target.value))}
 *         onBlur={field.onBlur}
 *         aria-invalid={field.invalid}
 *       />
 *     </FieldFrame>
 *   )
 * }
 * // modules/Panel/form.ts
 * export const { useAppForm } = ravandForm.extendForm({ fieldComponents: { MobileInput } })
 */
export function useFieldProps<TValue>(
  options: UseFieldPropsOptions<TValue> = {},
): FieldProps<TValue> {
  const { label, description, describedBy, required } = options
  const field = useFieldContext<TValue>()
  const errorMessage = useFieldError()
  const id = useId()
  useEffect(() => {
    rememberFieldLabel(field.form, field.name, label)
  }, [field.form, field.name, label])
  const validators = field.form.options.validators
  const isRequired =
    required ??
    isRequiredBySchema(
      validators?.onChange ?? validators?.onSubmit,
      field.name,
      'emptyValue' in options ? [options.emptyValue] : EMPTY_VALUES,
    )
  const invalid = errorMessage !== undefined
  return {
    id,
    name: field.name,
    value: field.state.value,
    onChange: field.handleChange,
    onBlur: field.handleBlur,
    errorMessage,
    invalid,
    describedBy: joinDescribedBy(
      id,
      Boolean(description),
      invalid,
      describedBy,
    ),
    required: isRequired,
    label:
      isRequired && label != null ? (
        <>
          {label}
          <span aria-hidden className="text-destructive">
            *
          </span>
        </>
      ) : (
        label
      ),
  }
}

const cache = new WeakMap<z.ZodType, Map<string, boolean>>()

/** The empty form values of controls that don't name theirs. */
const EMPTY_VALUES = ['', [], false]

/** `true` when `path` in a zod schema accepts neither `undefined`, `null` nor an empty form value. */
function isRequiredBySchema(
  schema: unknown,
  path: string,
  emptyValues: unknown[],
): boolean {
  if (!isZod(schema)) return false
  let byPath = cache.get(schema)
  if (!byPath) cache.set(schema, (byPath = new Map()))
  const key = `${path} ${JSON.stringify(emptyValues)}`
  let required = byPath.get(key)
  if (required === undefined) {
    const field = schemaAt(schema, path)
    required =
      field !== undefined &&
      ![undefined, null, ...emptyValues].some((value) => accepts(field, value))
    byPath.set(key, required)
  }
  return required
}

function accepts(schema: z.ZodType, value: unknown): boolean {
  try {
    return schema.safeParse(value).success
  } catch {
    // An async refinement can't run here, and an app's own refinement may not expect this value.
    return false
  }
}

function isZod(value: unknown): value is z.ZodType {
  return value instanceof z.ZodType
}

/** Joins the field's description id, error id, and any caller-provided `aria-describedby`. */
export function joinDescribedBy(
  id: string,
  hasDescription: boolean,
  invalid: boolean,
  extra?: string,
): string | undefined {
  const ids: string[] = []
  if (hasDescription) ids.push(`${id}-description`)
  if (invalid) ids.push(`${id}-error`)
  const trimmed = extra?.trim()
  if (trimmed) ids.push(trimmed)
  return ids.length > 0 ? ids.join(' ') : undefined
}
