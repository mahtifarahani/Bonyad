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
  disabled?: boolean
}

/**
 * shadcn `InputOTP` as a form field → `string` of Latin digits (Persian digits are accepted).
 * Always left to right.
 *
 * @example
 * <form.AppField name="code">{(field) => <field.InputOTP label="کد تأیید" length={6} />}</form.AppField>
 */
export function InputOTP({
  label,
  description,
  required,
  length,
  disabled,
}: InputOTPProps) {
  const field = useFieldProps<string>({ label, required, emptyValue: '' })
  return (
    <FieldFrame field={field} description={description}>
      {/* The code reads left to right in either direction; the box sits at the inline start. */}
      <div className="flex justify-start">
        <div dir="ltr">
          <UiInputOTP
            id={field.id}
            name={field.name}
            maxLength={length}
            inputMode="numeric"
            value={field.value ?? ''}
            // Persian/Arabic digits from a Persian keyboard become Latin; anything else is dropped.
            onChange={(code) =>
              field.onChange(toLatinDigits(code).replace(/\D/g, ''))
            }
            onBlur={field.onBlur}
            disabled={disabled}
            aria-invalid={field.invalid || undefined}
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
