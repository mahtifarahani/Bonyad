'use client'

import * as React from 'react'
import {
  useNumberField,
  useNumberFieldState,
  type UseNumberFieldStateOptions,
} from 'raqam'
// Lets people type Persian, Arabic, Devanagari, Bengali and Thai digits in every locale.
import 'raqam/locales'

import { useDirection } from '@/components/bonyad/direction'
import { useLocale } from '@/components/bonyad/locale'
import type { NumberInputOptions } from '@/components/bonyad/number-input'

/** The native props a number field passes on; the number is its own (`NumberInputOptions`). */
export type NumberFieldInputProps = Omit<
  React.ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'step'
>

type Handler = (...args: unknown[]) => void

const setRef = <T>(ref: React.Ref<T> | undefined, node: T) => {
  if (typeof ref === 'function') ref(node)
  else if (ref) ref.current = node
}

export function useNumberFieldParts({
  value,
  defaultValue = null,
  onValueChange,
  grouping = false,
  decimal = false,
  allowNegative,
  min,
  max,
  clamp = true,
  step,
  locale: localeProp,
  incrementLabel,
  decrementLabel,
  ref,
  ...props
}: NumberInputOptions &
  NumberFieldInputProps & {
    incrementLabel?: string
    decrementLabel?: string
  }) {
  const { locale: uiLocale } = useLocale()
  const direction = useDirection()
  const locale = localeProp ?? uiLocale
  const options = {
    value,
    defaultValue,
    onChange: onValueChange,
    locale,
    formatOptions: {
      useGrouping: grouping,
      maximumFractionDigits: decimal ? 20 : 0,
    },
    allowDecimal: decimal,
    allowNegative: allowNegative ?? (min === undefined || min < 0),
    minValue: min,
    maxValue: max,
    clampBehavior: clamp ? 'blur' : 'none',
    step,
    disabled: props.disabled,
    readOnly: props.readOnly,
    required: props.required,
  } satisfies UseNumberFieldStateOptions

  const state = useNumberFieldState(options)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const { inputProps, incrementButtonProps, decrementButtonProps } =
    useNumberField(
      {
        ...options,
        id: props.id,
        'aria-label': props['aria-label'],
        'aria-labelledby': props['aria-labelledby'],
        'aria-describedby': props['aria-describedby'],
        incrementLabel,
        decrementLabel,
      },
      state,
      inputRef,
    )

  const merged: Record<string, unknown> = {
    ...inputProps,
    // raqam aligns by the language. The side is the page's; the number itself reads left to right in
    // every language, or a minus sign would come after it.
    style: {
      ...inputProps.style,
      direction: 'ltr',
      unicodeBidi: 'plaintext',
      textAlign: direction === 'rtl' ? 'right' : undefined,
    } satisfies React.CSSProperties,
    inputMode: decimal ? 'decimal' : 'numeric',
  }
  for (const [key, prop] of Object.entries(props)) {
    if (prop === undefined) continue
    const own = merged[key]
    merged[key] =
      typeof own === 'function' && typeof prop === 'function'
        ? (...args: unknown[]) => {
            ;(own as Handler)(...args)
            ;(prop as Handler)(...args)
          }
        : key === 'style'
          ? { ...(own as object), ...(prop as object) }
          : prop
  }
  merged.ref = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      setRef(ref, node)
    },
    [ref],
  )
  return {
    inputProps: merged as NumberFieldInputProps & {
      value: string
      onChange: React.ChangeEventHandler<HTMLInputElement>
    },
    incrementButtonProps,
    decrementButtonProps,
  }
}
