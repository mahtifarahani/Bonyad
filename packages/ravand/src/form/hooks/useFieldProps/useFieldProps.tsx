import { type ReactNode, useId } from 'react'

import * as z from 'zod'

import { useFieldContext } from '../../formContext'
import { useFieldError } from '../useFieldError/useFieldError'

export interface UseFieldPropsOptions {
  /** The field's label; returned with a required asterisk when the field is required. */
  label?: ReactNode
  /** Overrides the required flag derived from the form's zod schema. */
  required?: boolean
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
  /** From the `required` option, else from the form's zod schema. */
  required: boolean
  /** The `label` option, with an asterisk when `required`. */
  label: ReactNode
}

/**
 * Wires a control to the current TanStack Form field: id, value, change and blur handlers, the
 * error, the required flag and the label (with its asterisk). Use it to build app fields with
 * shadcn's `Field` markup, then register them with `ravandForm.extendForm({ fieldComponents })`.
 *
 * A field is required when the form's zod schema (`validators.onChange`, else `onSubmit`) says
 * its value is neither optional nor nullable.
 *
 * @example
 * // modules/Panel/fields/MobileInput.tsx
 * export function MobileInput({ label }: { label: string }) {
 *   const field = useFieldProps<string>({ label })
 *   return (
 *     <Field data-invalid={field.invalid}>
 *       <FieldLabel htmlFor={field.id}>{field.label}</FieldLabel>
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
 *       {field.invalid && <FieldError>{field.errorMessage}</FieldError>}
 *     </Field>
 *   )
 * }
 * // modules/Panel/form.ts
 * export const { useAppForm } = ravandForm.extendForm({ fieldComponents: { MobileInput } })
 */
export function useFieldProps<TValue>({
  label,
  required,
}: UseFieldPropsOptions = {}): FieldProps<TValue> {
  const field = useFieldContext<TValue>()
  const errorMessage = useFieldError()
  const id = useId()
  const validators = field.form.options.validators
  const isRequired =
    required ??
    isRequiredBySchema(validators?.onChange ?? validators?.onSubmit, field.name)
  return {
    id,
    name: field.name,
    value: field.state.value,
    onChange: field.handleChange,
    onBlur: field.handleBlur,
    errorMessage,
    invalid: errorMessage !== undefined,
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

/** `true` when `path` in a zod schema accepts neither `undefined` nor `null`. */
function isRequiredBySchema(schema: unknown, path: string): boolean {
  if (!isZod(schema)) return false
  let byPath = cache.get(schema)
  if (!byPath) cache.set(schema, (byPath = new Map()))
  let required = byPath.get(path)
  if (required === undefined) {
    const field = schemaAt(schema, path)
    required =
      field !== undefined &&
      !field.safeParse(undefined).success &&
      !field.safeParse(null).success
    byPath.set(path, required)
  }
  return required
}

function isZod(value: unknown): value is z.ZodType {
  return value instanceof z.ZodType
}

/** The schema of a TanStack field path (`items[0].name`), through objects and arrays. */
function schemaAt(root: z.ZodType, path: string): z.ZodType | undefined {
  let schema: z.ZodType | undefined = root
  for (const key of path.split(/[.[\]]+/).filter(Boolean)) {
    if (!schema) return undefined
    const inner = unwrap(schema)
    if (inner instanceof z.ZodObject) schema = inner.shape[key] as z.ZodType
    else if (inner instanceof z.ZodArray) schema = inner.element as z.ZodType
    else return undefined
  }
  return schema
}

/** Through `.optional()`, `.nullable()`, `.default()`, … and pipes, to the shape inside. */
function unwrap(schema: z.ZodType): z.ZodType {
  const def = schema.def as { innerType?: z.ZodType; in?: z.ZodType }
  const inner = def.innerType ?? def.in
  return inner ? unwrap(inner) : schema
}
