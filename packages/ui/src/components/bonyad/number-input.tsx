import type * as React from 'react'

import { useNumberFieldParts } from '@/components/bonyad/shared/use-number-field-parts'
import { Input } from '@/components/ui/input'

type NumberInputOptions = {
  /** The number, or `null` when the field is empty (controlled). */
  value?: number | null
  /** Initial number when uncontrolled. */
  defaultValue?: number | null
  /** Called with the parsed number, or `null` when the field is emptied. */
  onValueChange?: (value: number | null) => void
  /** Show thousands separators while typing (`1,250,000`). */
  grouping?: boolean
  /** Allow a fractional part (`2.5`). */
  decimal?: boolean
  /** Smallest value: the field clamps to it on blur (see `clamp`) and ArrowDown stops there. */
  min?: number
  /** Largest value: the field clamps to it on blur (see `clamp`) and ArrowUp stops there. */
  max?: number
  /** Change a typed value outside `min` / `max` to the nearest one on blur. Default `true`. */
  clamp?: boolean
  /** What ArrowUp / ArrowDown add (Shift: ×10). Default `1`. */
  step?: number
  /**
   * The digits and separators shown, whatever the direction: `en-US` (default, also in RTL) shows
   * `1,250,000`; in a Persian UI pass `fa-IR` for `۱٬۲۵۰٬۰۰۰`. Typing accepts Persian, Arabic and
   * Latin digits either way.
   */
  locale?: string
}

type InputProps = Omit<
  React.ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'step'
>

type NumberInputProps = Omit<
  React.ComponentProps<typeof Input>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'step'
> &
  NumberInputOptions

/**
 * The number-typing behaviour of `NumberInput`, built on raqam's `useNumberField`, for inputs that
 * render something else (as `MoneyInput` does with `InputGroupInput`). Pass the options and the
 * input's own props; spread the result on the `<input>`. Your props win over raqam's, and your
 * event handlers run after raqam's.
 *
 * @example
 * const numberProps = useNumberInput({ grouping: true, value, onValueChange, id: 'total' })
 * return <InputGroupInput {...numberProps} />
 */
function useNumberInput(props: NumberInputOptions & InputProps) {
  return useNumberFieldParts(props).inputProps
}

/**
 * A text input for numbers (raqam's `spinbutton`) that accepts Persian, Arabic and Latin digits
 * and reports a `number` (or `null` when empty). Optional thousands grouping, decimals, `min` /
 * `max` / `step` (arrow keys) and a display `locale`. Other props go to `Input` (id, name,
 * aria-invalid, onBlur, …). The digits shown are Latin, also in RTL, unless `locale="fa-IR"`.
 *
 * @example
 * // In a Persian UI: ۲٫۵
 * <NumberInput id="weight" locale="fa-IR" decimal value={weight} onValueChange={setWeight} />
 */
function NumberInput(props: NumberInputProps) {
  return <Input data-slot="number-input" {...useNumberInput(props)} />
}

export { NumberInput, useNumberInput }
export type { NumberInputOptions, NumberInputProps }
