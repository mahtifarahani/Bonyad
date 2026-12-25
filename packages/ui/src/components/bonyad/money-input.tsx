'use client'

import type * as React from 'react'

import { useLocale } from '@/components/bonyad/locale'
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
  'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'step'
> &
  Omit<NumberInputOptions, 'grouping'> & {
    /** The unit shown after the amount (default: the symbol of `LocaleProvider`'s `currency`; without one «تومان» in Persian, else none). */
    unit?: React.ReactNode
  }

const hasCents = (currency: string | undefined) =>
  currency !== undefined &&
  new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions()
    .maximumFractionDigits !== 0

/**
 * An amount of money: `NumberInput` behaviour (thousands separators, `min` / `max` / `step`,
 * `locale`) inside shadcn's `InputGroup`, with the unit as an addon at the inline end. The value is
 * a `number`, or `null` when empty. Digits and unit follow `LocaleProvider`; a currency with cents
 * takes a fractional part (`decimal={false}` turns it off).
 *
 * @example
 * // `۱٬۲۵۰٬۰۰۰ تومان` in fa-IR, `1.250.000 €` in de-DE with currency="EUR"
 * <MoneyInput id="total" value={total} onValueChange={setTotal} />
 *
 * @example
 * // A unit of its own
 * <MoneyInput id="price" unit="USD" value={price} onValueChange={setPrice} />
 */
function MoneyInput({
  unit: unitProp,
  decimal,
  className,
  ...props
}: MoneyInputProps) {
  const { currency, moneyUnit } = useLocale()
  const unit = unitProp === undefined ? moneyUnit : unitProp
  const numberProps = useNumberInput({
    ...props,
    decimal: decimal ?? (unitProp === undefined && hasCents(currency)),
    grouping: true,
  })

  return (
    <InputGroup data-slot="money-input" className={className}>
      <InputGroupInput {...numberProps} />
      {unit != null && (
        <InputGroupAddon align="inline-end">
          <InputGroupText>{unit}</InputGroupText>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}

export { MoneyInput }
export type { MoneyInputProps }
