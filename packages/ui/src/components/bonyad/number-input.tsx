import * as React from 'react'

import { Input } from '@/components/ui/input'
import { toLatinDigits } from '@/lib/persian'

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
}

type NumberInputProps = Omit<
  React.ComponentProps<typeof Input>,
  'value' | 'defaultValue' | 'onChange' | 'type'
> &
  NumberInputOptions

const parse = (text: string): number | null =>
  text === '' || text === '.' ? null : Number(text.replaceAll(',', ''))

const group = (text: string) => {
  const [integer, fraction] = text.split('.')
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return fraction === undefined ? grouped : `${grouped}.${fraction}`
}

const display = (value: number | null | undefined, grouping: boolean) =>
  value === null || value === undefined || Number.isNaN(value)
    ? ''
    : grouping
      ? group(String(value))
      : String(value)

/**
 * The number-typing behaviour of `NumberInput`, for inputs that render
 * something else (as `MoneyInput` does with `InputGroupInput`). Returns props
 * to spread on an `<input>`.
 */
function useNumberInput({
  value,
  defaultValue = null,
  onValueChange,
  grouping = false,
  decimal = false,
}: NumberInputOptions) {
  const [text, setText] = React.useState(() =>
    display(value !== undefined ? value : defaultValue, grouping),
  )
  // Follow outside changes of a controlled value (e.g. a form reset).
  const [seen, setSeen] = React.useState(value)
  if (value !== seen) {
    setSeen(value)
    if (value !== parse(text)) setText(display(value, grouping))
  }

  // The caret to restore once React has written the new text: in a layout effect, so it is in
  // place before the next keystroke (a requestAnimationFrame could lose a fast second digit).
  const pendingCaret = React.useRef<{
    input: HTMLInputElement
    position: number
  } | null>(null)
  React.useLayoutEffect(() => {
    const pending = pendingCaret.current
    if (!pending) return
    pendingCaret.current = null
    if (document.activeElement === pending.input) {
      pending.input.setSelectionRange(pending.position, pending.position)
    }
  })

  const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target
    const raw = toLatinDigits(input.value)
      .replace(/[٫]/g, '.')
      .replace(/[,٬\s]/g, '')
    const valid = decimal ? /^\d*\.?\d*$/ : /^\d*$/
    // Not a number: ignore the keystroke (React restores the previous text).
    if (!valid.test(raw)) return
    const next = grouping ? group(raw) : raw
    // Keep the caret after the same digit when separators are added or removed.
    const caret = input.selectionStart ?? input.value.length
    const digitsBefore = toLatinDigits(input.value.slice(0, caret)).replace(
      /[^\d.]/g,
      '',
    ).length
    let position = 0
    for (
      let seenDigits = 0;
      position < next.length && seenDigits < digitsBefore;
      position++
    ) {
      if (next[position] !== ',') seenDigits++
    }
    pendingCaret.current = { input, position }
    setText(next)
    const parsed = parse(raw)
    if (parsed !== parse(text)) onValueChange?.(parsed)
  }

  return {
    type: 'text',
    inputMode: decimal ? 'decimal' : 'numeric',
    autoComplete: 'off',
    value: text,
    onChange,
  } satisfies React.ComponentProps<'input'>
}

/**
 * A text input for numbers that accepts Persian, Arabic and Latin digits and
 * reports a `number` (or `null` when empty). Optional thousands grouping and
 * decimals. Other props go to `Input` (id, name, aria-invalid, onBlur, …).
 *
 * @example
 * <NumberInput id="weight" decimal value={weight} onValueChange={setWeight} />
 */
function NumberInput({
  value,
  defaultValue,
  onValueChange,
  grouping,
  decimal,
  ...props
}: NumberInputProps) {
  const numberProps = useNumberInput({
    value,
    defaultValue,
    onValueChange,
    grouping,
    decimal,
  })
  return <Input data-slot="number-input" {...props} {...numberProps} />
}

export { NumberInput, useNumberInput }
export type { NumberInputOptions, NumberInputProps }
