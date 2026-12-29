"use client"

import * as React from "react"
import * as OTPInputPrimitive from "@ui-sdk/react/otp-input"
import { cn } from "tailwind-variants"
import { IconMinus } from "@tabler/icons-react"

import { useDirection } from "@/components/bonyad/direction"
import { useLocale } from "@/components/bonyad/locale"
import { toLatinDigits } from "@/lib/locale"

const REGEXP_ONLY_DIGITS = /^\d+$/
const REGEXP_ONLY_CHARS = /^[a-zA-Z]+$/
const REGEXP_ONLY_DIGITS_AND_CHARS = /^[a-zA-Z0-9]+$/

function InputOTP({
  className,
  containerClassName,
  value,
  defaultValue,
  ...props
}: React.ComponentProps<typeof OTPInputPrimitive.OTPInput> & {
  containerClassName?: string
}) {
  const direction = useDirection()
  return (
    <OTPInputPrimitive.OTPInput
      // A code reads left to right in every language.
      dir="ltr"
      value={value === undefined ? undefined : toLatinDigits(value)}
      defaultValue={
        defaultValue === undefined ? undefined : toLatinDigits(defaultValue)
      }
      className={cn(
        "flex w-fit items-center gap-2 has-disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        direction === "rtl" && "justify-end",
        containerClassName,
        className
      )}
      {...props}
    />
  )
}

function InputOTPGroup({
  className,
  ...props
}: React.ComponentProps<typeof OTPInputPrimitive.OTPInputGroup>) {
  return (
    <OTPInputPrimitive.OTPInputGroup
      className={cn(
        "flex items-center rounded-md has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

function InputOTPSlot({
  className,
  ...props
}: React.ComponentProps<typeof OTPInputPrimitive.OTPInputSlot>) {
  // The value stays Latin; the box shows the app's own digits.
  const { formatDigits } = useLocale()

  return (
    <OTPInputPrimitive.OTPInputSlot
      className={cn(
        "relative flex size-10 items-center justify-center border-y border-e border-input bg-(--field-surface) text-sm shadow-xs transition-all outline-none first:rounded-s-md first:border-s last:rounded-e-md aria-invalid:border-destructive data-[active=true]:z-10 data-[active=true]:border-ring data-[active=true]:ring-3 data-[active=true]:ring-ring/20 data-[active=true]:aria-invalid:border-destructive data-[active=true]:aria-invalid:ring-destructive/20 dark:data-[active=true]:aria-invalid:ring-destructive/40",
        className
      )}
      render={(slotProps, state) => (
        <div {...slotProps} data-active={state.active ? "true" : undefined} />
      )}
      {...props}
    >
      {(state) => (
        <>
          {state.char && formatDigits(state.char)}
          {state.hasFakeCaret && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-4 w-px animate-caret-blink bg-foreground duration-1000" />
            </div>
          )}
        </>
      )}
    </OTPInputPrimitive.OTPInputSlot>
  )
}

function InputOTPSeparator({
  ...props
}: React.ComponentProps<typeof OTPInputPrimitive.OTPInputSeparator>) {
  return (
    <OTPInputPrimitive.OTPInputSeparator
      className="flex items-center [&_svg:not([class*='size-'])]:size-4"
      {...props}
    >
      <IconMinus
      />
    </OTPInputPrimitive.OTPInputSeparator>
  )
}

export {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
  REGEXP_ONLY_CHARS,
  REGEXP_ONLY_DIGITS,
  REGEXP_ONLY_DIGITS_AND_CHARS,
}

/** The props of `InputOTP`. */
export type InputOTPProps = React.ComponentProps<typeof InputOTP>
