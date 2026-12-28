'use client'

import { createContext } from 'react'

/**
 * Internal bridge from a mounted Ravand `Form` to its enclosing `FormDialog`.
 * `Form` reports `form.state.isDirty` while mounted, and `null` on unmount so `FormDialog`
 * falls back to DOM input tracking when no Ravand `Form` is mounted.
 */
export const FormDirtyContext = createContext<
  ((dirty: boolean | null) => void) | null
>(null)
