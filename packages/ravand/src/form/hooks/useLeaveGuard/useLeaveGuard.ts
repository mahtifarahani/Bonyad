'use client'

import { useEffect, useState } from 'react'

import { type AnyFormApi, evaluate, useStore } from '@tanstack/react-form'
import { useBlocker } from '@tanstack/react-router'

import { type RavandStrings, useRavandStrings } from '../../../app'
import { showConfirm } from '../../../dialog'

/**
 * Warns before leaving with unsaved changes: a shadcn `AlertDialog` for router navigation, the
 * browser's own prompt for closing the tab. Inactive while submitting, so navigating inside the
 * mutation's success path works. After a save it is quiet until the user edits again. Needs `RavandProvider` (for the dialog).
 *
 * @example
 * const form = useAppForm({ … })
 * useLeaveGuard(form)
 */
export function useLeaveGuard(form: AnyFormApi) {
  const t = useRavandStrings()
  // `isSubmitSuccessful` stays true until the next submit, so it can't tell a saved form from one
  // edited after its save: compare with the values that were submitted.
  const [submitted, setSubmitted] = useState<unknown>()
  useEffect(() => {
    let wasSubmitting = false
    const { unsubscribe } = form.store.subscribe(() => {
      const { isSubmitting, values } = form.store.state
      if (isSubmitting && !wasSubmitting) setSubmitted(values)
      wasSubmitting = isSubmitting
    })
    return unsubscribe
  }, [form])
  const isDirty = useStore(
    form.store,
    (s) =>
      s.isDirty &&
      !s.isSubmitting &&
      !(s.isSubmitSuccessful && evaluate(s.values, submitted)),
  )
  useBlocker({
    shouldBlockFn: () => confirmLeave(t),
    disabled: !isDirty,
    enableBeforeUnload: isDirty,
  })
}

/** Resolves `true` (block) unless the user confirms leaving. */
async function confirmLeave(t: RavandStrings) {
  const leave = await showConfirm({
    title: t.leaveTitle,
    description: t.leaveDescription,
    confirmLabel: t.leaveConfirm,
    cancelLabel: t.leaveCancel,
    confirmVariant: 'destructive',
  })
  return !leave
}
