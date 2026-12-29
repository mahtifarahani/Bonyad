'use client'

import { type ReactNode, useEffect, useState } from 'react'

import { useFieldContext } from '../formContext'
import {
  type FieldProps,
  useFieldProps,
} from '../hooks/useFieldProps/useFieldProps'

/**
 * `useFieldProps` for `DateInput` and `TimeInput`. Their value is empty until every part is filled, so
 * the schema can't tell a half-typed date from none: an optional field would save as empty and lose
 * what was there. The control's own problem is kept as an error of the field, which stops the submit.
 */
export function useTypedField(options: {
  label?: ReactNode
  description?: ReactNode
  describedBy?: string
  required?: boolean
}): FieldProps<string> & {
  onProblemChange: (problem: string | null) => void
} {
  const props = useFieldProps<string>({ ...options, emptyValue: '' })
  const field = useFieldContext<string>()
  const [problem, setProblem] = useState<string | null>(null)
  const kept = field.state.meta.errorMap.onMount as string | undefined

  const { form, name } = field

  // `onMount` is the one error TanStack Form leaves alone when it validates again. `form.reset()`
  // drops it, and then it is put back for as long as the parts are half typed.
  useEffect(() => {
    if ((kept ?? null) !== problem) setFieldProblem(form, name, problem)
  }, [form, name, kept, problem])
  // A field that leaves the page must not hold the form back.
  useEffect(() => () => setFieldProblem(form, name, null), [form, name])

  // What the schema says of a whole date is more exact than "not available".
  const schemaError = field.state.meta.errors.find((error) => error !== problem)
  const isHalfTyped = problem !== null && !props.value
  return {
    ...props,
    errorMessage: !props.invalid
      ? undefined
      : isHalfTyped || schemaError === undefined
        ? (problem ?? props.errorMessage)
        : messageOf(schemaError),
    onProblemChange: setProblem,
  }
}

const messageOf = (error: unknown) =>
  typeof error === 'string'
    ? error
    : String((error as { message?: unknown }).message ?? error)

function setFieldProblem(
  form: ReturnType<typeof useFieldContext<string>>['form'],
  name: string,
  problem: string | null,
) {
  const meta = form.getFieldMeta(name)
  // Setting the meta of a removed field (a row of a list) would bring it back.
  if (!meta || (meta.errorMap.onMount ?? null) === problem) return
  form.setFieldMeta(name, {
    ...meta,
    errorMap: { ...meta.errorMap, onMount: problem ?? undefined },
  })
  // No value changed, so nothing has been validated: without this the first submit would stop here and
  // not show what is wrong with the other fields.
  if (problem !== null) void form.validate('change')
}
