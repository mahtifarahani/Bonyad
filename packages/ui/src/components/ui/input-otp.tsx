"use client"

import * as React from "react"
import { cn } from "tailwind-variants"
import {
  OTPInput,
  OTPInputContext,
  REGEXP_ONLY_CHARS,
  REGEXP_ONLY_DIGITS,
  REGEXP_ONLY_DIGITS_AND_CHARS,
} from "input-otp"
import { IconMinus } from "@tabler/icons-react"

import { useLocale } from "@/components/bonyad/locale"
import { toLatinDigits } from "@/lib/locale"

function InputOTP({
  className,
  containerClassName,
  dir = "ltr",
  value,
  defaultValue,
  onChange,
  onChangeCapture,
  onComplete,
  pasteTransformer,
  ...props
}: React.ComponentProps<typeof OTPInput> & {
  containerClassName?: string
}) {
  const handleChangeCapture = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const raw = event.currentTarget.value
      const normalized = toLatinDigits(raw)
      if (normalized !== raw) {
        const start = event.currentTarget.selectionStart
        const end = event.currentTarget.selectionEnd
        event.currentTarget.value = normalized
        if (start !== null && end !== null) {
          event.currentTarget.setSelectionRange(start, end)
        }
      }
      onChangeCapture?.(event)
    },
    [onChangeCapture]
  )

  const handleChange = React.useCallback(
    (next: string) => {
      onChange?.(toLatinDigits(next))
    },
    [onChange]
  )

  const handleComplete = React.useCallback(
    (...args: unknown[]) => {
      if (!onComplete) return
      const [first, ...rest] = args
      onComplete(typeof first === "string" ? toLatinDigits(first) : first, ...rest)
    },
    [onComplete]
  )

  const handlePaste = React.useCallback(
    (pasted: string) =>
      toLatinDigits(pasteTransformer ? pasteTransformer(pasted) : pasted),
    [pasteTransformer]
  )

  return (
    <OTPInput
      data-slot="input-otp"
      dir={dir}
      value={value !== undefined ? toLatinDigits(value) : undefined}
      defaultValue={
        typeof defaultValue === "string"
          ? toLatinDigits(defaultValue)
          : defaultValue
      }
      onChange={onChange ? handleChange : undefined}
      onChangeCapture={handleChangeCapture}
      onComplete={onComplete ? handleComplete : undefined}
      pasteTransformer={handlePaste}
      containerClassName={cn(
        "cn-input-otp flex w-fit items-center [direction:ltr] has-disabled:opacity-50 rtl:justify-end",
        containerClassName
      )}
      spellCheck={false}
      className={cn("disabled:cursor-not-allowed", className)}
      {...props}
    />
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-group"
      className={cn(
        "flex items-center rounded-md has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  index: number
}) {
  const { formatDigits } = useLocale()
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {}
  // The value stays Latin; the box shows the app's own digits.
  const displayChar = char ? formatDigits(char) : char

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cn(
        "relative flex size-10 items-center justify-center border-y border-e border-input bg-(--field-surface) text-sm shadow-xs transition-all outline-none first:rounded-s-md first:border-s last:rounded-e-md aria-invalid:border-destructive data-[active=true]:z-10 data-[active=true]:border-ring data-[active=true]:ring-3 data-[active=true]:ring-ring/20 data-[active=true]:aria-invalid:border-destructive data-[active=true]:aria-invalid:ring-destructive/20 dark:data-[active=true]:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    >
      {displayChar}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-4 w-px animate-caret-blink bg-foreground duration-1000" />
        </div>
      )}
    </div>
  )
}

function InputOTPSeparator({ ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-otp-separator"
      className="flex items-center [&_svg:not([class*='size-'])]:size-4"
      role="separator"
      {...props}
    >
      <IconMinus
      />
    </div>
  )
}

export {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
  REGEXP_ONLY_DIGITS,
  REGEXP_ONLY_CHARS,
  REGEXP_ONLY_DIGITS_AND_CHARS,
}
