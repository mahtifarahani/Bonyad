import { useState } from 'react'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import { Field, FieldLabel } from '@bonyad/ui/field'
import { Input } from '@bonyad/ui/input'
import { MoneyInput } from '@bonyad/ui/money-input'
import { Switch } from '@bonyad/ui/switch'
import { IconShoppingBag } from '@tabler/icons-react'

import { DeliveryDate } from './DeliveryDate'

export function OrderForm({ locale }: { locale: 'fa' | 'en' }) {
  const fa = locale === 'fa'
  const [name, setName] = useState<string>()
  const [amount, setAmount] = useState<number | null>(2450000)
  const [date, setDate] = useState<string | null>('2026-12-21')
  const [express, setExpress] = useState(true)
  const [saved, setSaved] = useState(false)

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault()
        setSaved(true)
      }}
    >
      <div className="flex items-center gap-3">
        <span className="hidden size-10 shrink-0 place-items-center @xs:grid rounded-md bg-primary/12 text-primary">
          <IconShoppingBag size={22} />
        </span>
        <h3 className="text-base font-semibold @xs:text-lg">
          {fa ? 'سفارش جدید' : 'New order'}
        </h3>
        <Badge
          render={<output />}
          className="ms-auto"
          variant={saved ? 'default' : 'secondary'}
        >
          {saved ? (fa ? 'ثبت شد' : 'Saved') : fa ? 'پیش‌نویس' : 'Draft'}
        </Badge>
      </div>
      <Field>
        <FieldLabel htmlFor="customer">
          {fa ? 'نام مشتری' : 'Customer'}
        </FieldLabel>
        <Input
          id="customer"
          required
          dir="auto"
          value={name ?? (fa ? 'سارا محمدی' : 'Sara Mohammadi')}
          onChange={(event) => {
            setName(event.target.value)
            setSaved(false)
          }}
        />
      </Field>
      <div className="grid gap-4 @sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="total">
            {fa ? 'مبلغ کل' : 'Order total'}
          </FieldLabel>
          <MoneyInput
            id="total"
            key={locale}
            required
            min={1}
            locale={fa ? 'fa-IR' : 'en-US'}
            unit={fa ? 'تومان' : 'IRT'}
            value={amount}
            onValueChange={(value) => {
              setAmount(value)
              setSaved(false)
            }}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="delivery">
            {fa ? 'تاریخ تحویل' : 'Delivery date'}
          </FieldLabel>
          <DeliveryDate
            id="delivery"
            locale={locale}
            value={date}
            onValueChange={(value) => {
              setDate(value)
              setSaved(false)
            }}
          />
        </Field>
      </div>
      <div className="flex items-center justify-between gap-3">
        <FieldLabel htmlFor="express">
          {fa ? 'ارسال فوری' : 'Express shipping'}
        </FieldLabel>
        <Switch
          id="express"
          checked={express}
          onCheckedChange={(value) => {
            setExpress(value)
            setSaved(false)
          }}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <code dir="ltr" className="text-xs text-muted-foreground">
          ISO: {date ?? 'null'}
        </code>
        <Button type="submit" size="sm">
          {fa ? 'ثبت سفارش' : 'Create order'}
        </Button>
      </div>
    </form>
  )
}
