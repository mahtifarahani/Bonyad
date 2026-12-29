'use client'

import { createFormHookContexts } from '@tanstack/react-form'

/**
 * Ravand's TanStack Form contexts. Field components read their field with `useFieldContext`;
 * form-level components read the form with `useFormContext`.
 *
 * Kept apart from `formHook.ts` so field files can import these without an import cycle.
 */
export const { fieldContext, formContext, useFieldContext, useFormContext } =
  /*#__PURE__*/ createFormHookContexts()
