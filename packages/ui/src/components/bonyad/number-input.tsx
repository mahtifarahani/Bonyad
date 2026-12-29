'use client'

import {
  type NumberFieldInputProps,
  useNumberFieldParts,
} from '@/components/bonyad/shared/use-number-field-parts'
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
  /** Allow negative numbers (`-`). Default: `true` unless `min` is `0` or greater. */
  allowNegative?: boolean
  /** Smallest value: the field clamps to it on blur (see `clamp`) and ArrowDown stops there. */
  min?: number
  /** Largest value: the field clamps to it on blur (see `clamp`) and ArrowUp stops there. */
  max?: number
  /** Change a typed value outside `min` / `max` to the nearest one on blur. Default `true`. */
  clamp?: boolean
  /** What ArrowUp / ArrowDown add (Shift: ×10). Default `1`. */
  step?: number
  /**
   * The digits and separators shown. Default: `LocaleProvider`'s locale (`1,250,000` in `en-US`,
   * `1.250.000` in `de-DE`, `۱٬۲۵۰٬۰۰۰` in `fa-IR`). Typing accepts Latin, Persian and Arabic digits
   * in every locale.
   */
  locale?: string
}

type NumberInputProps = NumberFieldInputProps & NumberInputOptions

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
function useNumberInput(props: NumberInputProps) {
  return useNumberFieldParts(props).inputProps
}

/**
 * A text input for numbers (raqam's `spinbutton`) that accepts Persian, Arabic and Latin digits
 * and reports a `number` (or `null` when empty). Optional thousands grouping, decimals, `min` /
 * `max` / `step` (arrow keys). The digits shown follow `LocaleProvider`, or a `locale` of the
 * input's own. Other props go to `Input` (id, name, aria-invalid, onBlur, …).
 *
 * @example
 * <NumberInput id="weight" decimal value={weight} onValueChange={setWeight} />
 */
function NumberInput(props: NumberInputProps) {
  return <Input {...useNumberInput(props)} />
}

export { NumberInput, useNumberInput }
export type { NumberInputOptions, NumberInputProps }
