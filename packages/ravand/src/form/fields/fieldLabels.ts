import type { AnyFormApi } from '@tanstack/react-form'

import { schemaLabel } from './schemaAt'

const formLabels = new WeakMap<object, Map<string, string>>()

/** Remembers a mounted field's string label so it is still known if the field unmounts later. */
export function rememberFieldLabel(
  form: AnyFormApi,
  name: string,
  label: unknown,
) {
  if (typeof label !== 'string') return
  const text = label.trim()
  if (!text) return
  let map = formLabels.get(form.store)
  if (!map) formLabels.set(form.store, (map = new Map()))
  map.set(name, text)
}

/** Resolves a field's human label from a previously mounted field or the form's zod schema. */
export function getFieldLabel(
  form: AnyFormApi,
  name: string,
): string | undefined {
  const remembered = formLabels.get(form.store)?.get(name)
  if (remembered) return remembered
  const validators = form.options.validators
  return (
    schemaLabel(validators?.onChange, name) ??
    schemaLabel(validators?.onSubmit, name)
  )
}
