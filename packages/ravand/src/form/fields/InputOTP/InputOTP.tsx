'use client'

import { useRef } from 'react'

import {
  InputOTP as UiInputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@bonyad/ui/input-otp'
import { toLatinDigits } from '@bonyad/ui/lib/persian'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { FieldFrame, type FieldOptions } from '../FieldFrame'

export interface InputOTPProps extends FieldOptions {
  /** Number of digits. */
  length: number
  /** Focus the first box when the field appears, on a page that only asks for the code. */
  autoFocus?: boolean
  /**
   * Called with the code (Latin digits) when the last digit is in, and with the `<form>` around
   * the field: `form?.requestSubmit()` submits like the button does, server errors included.
   */
  onComplete?: (code: string, form: HTMLFormElement | null) => void
  disabled?: boolean
}

/**
 * shadcn `InputOTP` as a form field → `string` of Latin digits (Persian digits are accepted).
 * Always left to right.
 *
 * @example
 * <form.AppField name="code">{(field) => <field.InputOTP label="کد تأیید" length={6} />}</form.AppField>
 *
 * @example
 * // A sign-in step: ready to type, and sent with the last digit
 * <field.InputOTP
 *   label="کد تأیید"
 *   length={6}
 *   autoFocus
 *   onComplete={(_code, form) => form?.requestSubmit()}
 * />
 */
export function InputOTP({
  label,
  description,
  required,
  length,
  autoFocus,
  onComplete,
  disabled,
}: InputOTPProps) {
  const field = useFieldProps<string>({
    label,
    description,
    required,
    emptyValue: '',
  })
  const ref = useRef<HTMLDivElement>(null)
  return (
    <FieldFrame field={field} description={description}>
      {/* The code reads left to right in either direction; the box sits at the inline start. */}
      <div className="flex justify-start">
        <div dir="ltr">
          <UiInputOTP
            ref={ref}
            id={field.id}
            name={field.name}
            maxLength={length}
            inputMode="numeric"
            pattern={/[0-9\u06F0-\u06F9\u0660-\u0669]/}
            value={field.value ?? ''}
            // Persian/Arabic digits from a Persian keyboard become Latin; anything else is dropped.
            onValueChange={(code) =>
              field.onChange(toLatinDigits(code).replace(/\D/g, ''))
            }
            onBlur={field.onBlur}
            // oxlint-disable-next-line jsx-a11y/no-autofocus -- the page's choice, off by default
            autoFocus={autoFocus}
            onValueCommit={(code) =>
              onComplete?.(
                toLatinDigits(code).replace(/\D/g, ''),
                ref.current?.closest('form') ?? null,
              )
            }
            disabled={disabled}
            aria-invalid={field.invalid || undefined}
            aria-describedby={field.describedBy}
          >
            <InputOTPGroup>
              {Array.from({ length }, (_, index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  aria-invalid={field.invalid || undefined}
                />
              ))}
            </InputOTPGroup>
          </UiInputOTP>
        </div>
      </div>
    </FieldFrame>
  )
}
