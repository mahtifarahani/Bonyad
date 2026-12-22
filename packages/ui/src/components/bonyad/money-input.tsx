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
import { UiStringsContext } from '@/lib/ui-strings'

type MoneyInputProps = Omit<
  React.ComponentProps<typeof InputGroupInput>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'step'
> &
  Omit<NumberInputOptions, 'grouping'> & {
    /** The unit shown after the amount (default «تومان», in LTR `Toman`). */
    unit?: React.ReactNode
  }

/**
 * An amount of money: `NumberInput` behaviour (raqam: Persian digits, thousands
 * separators, `min` / `max` / `step`, `locale`) inside shadcn's `InputGroup`, with the unit as an addon at the
 * inline end. The value is a `number`, or `null` when empty. The digits shown are Latin, also in RTL,
 * unless `locale="fa-IR"`.
 *
 * @example
 * // In a Persian UI: ۱٬۲۵۰٬۰۰۰
 * <MoneyInput id="total" locale="fa-IR" value={total} onValueChange={setTotal} />
 *
 * @example
 * // Another currency than Toman
 * <MoneyInput id="price" unit="USD" value={price} onValueChange={setPrice} />
 */
function MoneyInput({
  unit = React.use(UiStringsContext).Toman,
  className,
  ...props
}: MoneyInputProps) {
  const numberProps = useNumberInput({ ...props, grouping: true })

  return (
    <InputGroup data-slot="money-input" className={className}>
      <InputGroupInput {...numberProps} />
      <InputGroupAddon align="inline-end">
        <InputGroupText>{unit}</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  )
}

export { MoneyInput }
export type { MoneyInputProps }
