import { type AnyFormApi, useStore } from '@tanstack/react-form'
import { useBlocker } from '@tanstack/react-router'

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
  const isDirty = useStore(
    form.store,
    (s) => s.isDirty && !s.isSubmitting && !s.isSubmitSuccessful,
  )
  useBlocker({
    shouldBlockFn: confirmLeave,
    disabled: !isDirty,
    enableBeforeUnload: isDirty,
  })
}

/** Resolves `true` (block) unless the user confirms leaving. */
async function confirmLeave() {
  const leave = await showConfirm({
    title: 'تغییرات ذخیره نشده‌اند',
    description: 'اگر از این صفحه خارج شوید، تغییرات از بین می‌روند.',
    confirmLabel: 'خروج',
    cancelLabel: 'ماندن',
    confirmVariant: 'destructive',
  })
  return !leave
}
