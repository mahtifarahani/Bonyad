import { type AnyFormApi, useStore } from '@tanstack/react-form'
import { useBlocker } from '@tanstack/react-router'

import { type RavandStrings, useRavandStrings } from '../../../app'
import { showConfirm } from '../../../dialog'

/**
 * Warns before leaving with unsaved changes: a shadcn `AlertDialog` for router navigation, the
 * browser's own prompt for closing the tab. Inactive while submitting, so navigating inside the
 * mutation's success path works. Needs `RavandProvider` (for the dialog).
 *
 * @example
 * const form = useAppForm({ … })
 * useLeaveGuard(form)
 */
export function useLeaveGuard(form: AnyFormApi) {
  const t = useRavandStrings()
  const isDirty = useStore(
    form.store,
    (s) => s.isDirty && !s.isSubmitting && !s.isSubmitSuccessful,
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
