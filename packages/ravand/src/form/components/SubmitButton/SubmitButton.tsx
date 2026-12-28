'use client'

import { type ComponentProps, type ReactNode, use } from 'react'

import { Button } from '@bonyad/ui/button'
import { Spinner } from '@bonyad/ui/spinner'
import { useStore } from '@tanstack/react-form'
import {
  detectPlatform,
  formatForAria,
  useDefaultHotkeysOptions,
} from '@tanstack/react-hotkeys'
import { cn } from 'tailwind-variants'

import { ravandHotkeys, useRavandStrings } from '../../../app'
import { useFormContext } from '../../formContext'
import { FormElementIdContext } from '../Form/formElementId'

export type SubmitButtonProps = Omit<
  ComponentProps<typeof Button>,
  'type' | 'form' | 'children'
> & {
  children?: ReactNode
}

/**
 * Submit button of the enclosing `Form` (text «ذخیره» / "Save" by default): a shadcn `Button` that swaps its text for a
 * spinner, at the same width and with `aria-busy`, while submitting, and `aria-keyshortcuts` for the form's shortcut (`Mod+S`). It is disabled only while
 * the form submits, and keeps the focus then; an invalid form leaves it on (validation runs on
 * submit). Registered as a form component, so
 * use it as `form.SubmitButton`, usually inside `FormActions`; it submits its `Form` even when
 * `FormActions` moves it into a dialog footer.
 *
 * @example
 * <FormActions>
 *   <form.SubmitButton>ذخیره</form.SubmitButton>
 * </FormActions>
 *
 * @example
 * // Two ways to save: `onClick` runs before the submit, so set the field that differs there.
 * <FormActions>
 *   <form.SubmitButton onClick={() => form.setFieldValue('status', 'draft')}>پیش‌نویس</form.SubmitButton>
 *   <form.SubmitButton onClick={() => form.setFieldValue('status', 'published')}>انتشار</form.SubmitButton>
 * </FormActions>
 */
export function SubmitButton({
  children,
  disabled,
  ...props
}: SubmitButtonProps) {
  const t = useRavandStrings()
  const form = useFormContext()
  const isSubmitting = useStore(form.store, (s) => s.isSubmitting)
  // Always named: its `Form` registers the shortcut (no wait for the registration to show up).
  const platform = useDefaultHotkeysOptions().platform ?? detectPlatform()
  return (
    <Button
      aria-keyshortcuts={formatForAria(ravandHotkeys.submitForm, { platform })}
      focusableWhenDisabled={isSubmitting}
      {...props}
      type="submit"
      form={use(FormElementIdContext)}
      aria-busy={isSubmitting || undefined}
      disabled={disabled || isSubmitting}
    >
      {/* The spinner covers the text, which keeps its room (and the button's name). */}
      <span className="grid place-items-center gap-[inherit] *:[grid-area:1/1]">
        <span
          className={cn(
            'inline-flex items-center gap-[inherit]',
            isSubmitting && 'opacity-0',
          )}
        >
          {children ?? t.save}
        </span>
        {isSubmitting && <Spinner aria-hidden />}
      </span>
    </Button>
  )
}
