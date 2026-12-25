import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@bonyad/ui/field'
import { MoneyInput } from '@bonyad/ui/money-input'
import { NumberInput } from '@bonyad/ui/number-input'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

const meta = {
  title: 'Bonyad/Number Input',
  component: NumberInput,
  decorators: [(Story) => <div className="w-80 p-6">{Story()}</div>],
} satisfies Meta<typeof NumberInput>

export default meta
type Story = StoryObj<typeof meta>

function NumberInputStates() {
  const [count, setCount] = useState<number | null>(12)
  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="count">تعداد</FieldLabel>
        <NumberInput id="count" value={count} onValueChange={setCount} />
        <FieldDescription>
          ارقام فارسی هم پذیرفته می‌شود. مقدار: {String(count)}
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="weight">وزن (کیلوگرم)</FieldLabel>
        <NumberInput id="weight" decimal defaultValue={2.5} />
      </Field>
      <Field>
        <FieldLabel htmlFor="stock">موجودی</FieldLabel>
        <NumberInput id="stock" grouping defaultValue={1250000} />
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="capacity">ظرفیت</FieldLabel>
        <NumberInput id="capacity" aria-invalid defaultValue={0} />
        <FieldError>ظرفیت باید بیشتر از صفر باشد.</FieldError>
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="locked">قفل‌شده</FieldLabel>
        <NumberInput id="locked" disabled defaultValue={7} />
      </Field>
    </FieldGroup>
  )
}

export const AllStates: Story = { render: () => <NumberInputStates /> }

function MoneyInputStates() {
  const [total, setTotal] = useState<number | null>(1250000)
  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="total">مبلغ سفارش</FieldLabel>
        <MoneyInput id="total" value={total} onValueChange={setTotal} />
        <FieldDescription>مقدار: {String(total)}</FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="fee">کارمزد</FieldLabel>
        <MoneyInput id="fee" unit="ریال" defaultValue={50000} />
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="discount">تخفیف</FieldLabel>
        <MoneyInput id="discount" aria-invalid defaultValue={99999999} />
        <FieldError>تخفیف از مبلغ سفارش بیشتر است.</FieldError>
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="paid">پرداخت‌شده</FieldLabel>
        <MoneyInput id="paid" disabled defaultValue={300000} />
      </Field>
    </FieldGroup>
  )
}

export const Money: Story = { render: () => <MoneyInputStates /> }

function RangeAndLocaleFields() {
  const [count, setCount] = useState<number | null>(3)
  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="seats">تعداد صندلی</FieldLabel>
        <NumberInput
          id="seats"
          min={1}
          max={10}
          value={count}
          onValueChange={setCount}
        />
        <FieldDescription>
          از ۱ تا ۱۰؛ با کلیدهای بالا و پایین. مقدار: {String(count)}
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="dose">مقدار مصرف (میلی‌لیتر)</FieldLabel>
        <NumberInput id="dose" decimal min={0} step={0.5} defaultValue={2.5} />
      </Field>
      <Field>
        <FieldLabel htmlFor="stock-en">موجودی (لاتین)</FieldLabel>
        <NumberInput
          id="stock-en"
          locale="en-US"
          grouping
          defaultValue={1250000}
        />
        <FieldDescription>
          ارقام لاتین با <code dir="ltr">locale="en-US"</code>.
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="price-de">قیمت (یورو)</FieldLabel>
        <MoneyInput
          id="price-de"
          locale="de-DE"
          unit="€"
          min={0}
          defaultValue={480000}
        />
      </Field>
    </FieldGroup>
  )
}

/** `min` / `max` / `step` with the arrow keys, and overriding `locale` per input (inputs follow `LocaleProvider` by default). */
export const RangeAndLocale: Story = { render: () => <RangeAndLocaleFields /> }
