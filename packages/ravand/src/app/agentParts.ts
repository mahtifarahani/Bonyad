import type { Ref } from 'react'

/**
 * The form field behind a control, by its element: an agent's bridge sees the control, and undoing
 * needs the form's own value. `@bonyad/ravand/agent` reads it; not public.
 */
export interface AgentField {
  get: () => unknown
  set: (value: unknown) => void
}

const fields = new WeakMap<Element, AgentField>()

/** The form field an element is in. */
export function agentFieldOf(element: Element): AgentField | undefined {
  for (let el: Element | null = element; el; el = el.parentElement) {
    const field = fields.get(el)
    if (field) return field
  }
  return undefined
}

/** How much of a form field an assistant sees. See `FieldOptions['agent']`. */
export type AgentAccess = 'private' | 'readable' | 'hidden'

/** For a field's outermost element. */
export function agentFieldProps(
  // `never`: any field's `onChange`, whatever its value is.
  field: { value?: unknown; onChange?: (value: never) => void },
  access: AgentAccess = 'private',
): {
  ref?: Ref<never>
  'data-agent-secret'?: string
  'data-agent-hidden'?: string
} {
  const { onChange } = field
  return {
    ref: (el: Element | null) => {
      if (el && onChange)
        fields.set(el, {
          get: () => field.value,
          set: (value) => onChange(value as never),
        })
    },
    'data-agent-secret': access === 'private' ? '' : undefined,
    'data-agent-hidden': access === 'hidden' ? '' : undefined,
  }
}

/** What a person confirms: the texts among a dialog's title, description and button. */
export const agentConfirmText = (...parts: unknown[]) =>
  parts.filter((part) => typeof part === 'string' && part).join(' — ') ||
  'This needs a person.'
