'use client'

import type * as React from 'react'

import { useLocale } from '@/components/bonyad/locale'
import {
  useNumberInput,
  type NumberInputProps,
} from '@/components/bonyad/number-input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group'
import { moneyUnit } from '@/lib/locale'

type MoneyInputProps = Omit<NumberInputProps, 'grouping'> & {
  /** The ISO 4217 currency of this amount (default: `LocaleProvider`'s `currency`). */
  currency?: string
  /** The unit shown after the amount (default: the symbol of `currency`; without one «تومان» in Persian, else none). */
  unit?: React.ReactNode
}

const hasCents = (currency: string | undefined) =>
  currency !== undefined &&
  new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions()
    .maximumFractionDigits !== 0

const currencyLeads = (locale: string, currency: string) => {
  const parts = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).formatToParts(0)
  const symbol = parts.findIndex((part) => part.type === 'currency')
  const number = parts.findIndex((part) => part.type === 'integer')
  return symbol !== -1 && number !== -1 && symbol < number
}

/**
 * An amount of money: `NumberInput` behaviour (thousands separators, `min` / `max` / `step`,
 * `locale`) inside shadcn's `InputGroup`, with the unit as an addon placed according to
 * `Intl.NumberFormat`'s currency order (`inline-start` for leading symbols like `$` in `en-US`,
 * `inline-end` for trailing symbols like `€` in `de-DE`, `تومان` in `fa-IR`, or custom `unit`s).
 * The value is a `number`, or `null` when empty. Digits and unit follow `LocaleProvider`; a
 * currency with cents takes a fractional part (`decimal={false}` turns it off).
 *
 * @example
 * // `۱٬۲۵۰٬۰۰۰ تومان` in fa-IR, `1.250.000 €` in de-DE with currency="EUR"
 * <MoneyInput id="total" value={total} onValueChange={setTotal} />
 *
 * @example
 * // A currency of its own, whatever the app's is
 * <MoneyInput id="price" currency="USD" value={price} onValueChange={setPrice} />
 *
 * @example
 * // A unit that is no currency
 * <MoneyInput id="score" unit="points" value={score} onValueChange={setScore} />
 */
function MoneyInput({
  locale: localeProp,
  currency: currencyProp,
  unit: unitProp,
  decimal,
  className,
  ...props
}: MoneyInputProps) {
  const { locale: appLocale, currency: appCurrency } = useLocale()
  const locale = localeProp ?? appLocale
  const currency = currencyProp ?? appCurrency
  const unit = unitProp === undefined ? moneyUnit(locale, currency) : unitProp
  const align =
    unitProp === undefined && currency && currencyLeads(locale, currency)
      ? 'inline-start'
      : 'inline-end'
  const numberProps = useNumberInput({
    ...props,
    locale,
    decimal: decimal ?? (unitProp === undefined && hasCents(currency)),
    grouping: true,
  })

  return (
    <InputGroup
      data-slot="money-input"
      data-disabled={props.disabled ? 'true' : undefined}
      className={className}
    >
      <InputGroupInput {...numberProps} />
      {unit != null && (
        <InputGroupAddon align={align}>
          <InputGroupText>{unit}</InputGroupText>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}

export { MoneyInput }
export type { MoneyInputProps }
