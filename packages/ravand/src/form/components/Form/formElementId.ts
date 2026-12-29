'use client'

import { createContext } from 'react'

/**
 * The `id` of the enclosing `Form`'s `<form>` element. `form.SubmitButton` sets it as its `form`
 * attribute, so it still submits when `FormActions` portals it into a dialog footer.
 */
export const FormElementIdContext = createContext<string | undefined>(undefined)
