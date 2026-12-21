import * as React from 'react'

import {
  useNumberInput,
  type NumberInputOptions,
} from '@/components/bonyad/number-input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group'

type MoneyInputProps = Omit<
  React.ComponentProps<typeof InputGroupInput>,
  'value' | 'defaultValue' | 'onChange' | 'type'
> &
  Omit<NumberInputOptions, 'grouping'> & {
    /** The unit shown after the amount (default «تومان»). */
    unit?: React.ReactNode
  }

/**
 * An amount of money: `NumberInput` behaviour (Persian digits, thousands
 * separators) inside shadcn's `InputGroup`, with the unit as an addon at the
 * inline end. The value is a `number`, or `null` when empty.
 *
 * @example
 * <MoneyInput id="total" value={total} onValueChange={setTotal} />
 */
function MoneyInput({
  value,
  defaultValue,
  onValueChange,
  decimal,
  unit = 'تومان',
  className,
  ...props
}: MoneyInputProps) {
  const numberProps = useNumberInput({
    value,
    defaultValue,
    onValueChange,
    decimal,
    grouping: true,
  })

  return (
    <InputGroup data-slot="money-input" className={className}>
      <InputGroupInput {...props} {...numberProps} />
      <InputGroupAddon align="inline-end">
        <InputGroupText>{unit}</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  )
}

export { MoneyInput }
export type { MoneyInputProps }
