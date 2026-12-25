import { useState } from 'react'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import { DatePicker } from '@bonyad/ui/date-picker'
import { Field, FieldLabel } from '@bonyad/ui/field'
import { Input } from '@bonyad/ui/input'
import { useLocale } from '@bonyad/ui/locale'
import { MoneyInput } from '@bonyad/ui/money-input'
import { Switch } from '@bonyad/ui/switch'
import { IconShoppingBag } from '@tabler/icons-react'

import type { LandingCopy } from '../i18n/types'

type OrderFormLabels = LandingCopy['playground']['orderForm']

export function OrderForm({ labels }: { labels: OrderFormLabels }) {
  const { locale } = useLocale()
  const [name, setName] = useState<string>()
  const [amount, setAmount] = useState<number | null>(125000)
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
        <span className="hidden size-10 shrink-0 place-items-center rounded-md bg-primary/12 text-primary @xs:grid">
          <IconShoppingBag size={22} />
        </span>
        <h3 className="text-base font-semibold @xs:text-lg">{labels.title}</h3>
        <Badge
          render={<output />}
          className="ms-auto"
          variant={saved ? 'default' : 'secondary'}
        >
          {saved ? labels.saved : labels.draft}
        </Badge>
      </div>
      <Field>
        <FieldLabel htmlFor="customer">{labels.customerLabel}</FieldLabel>
        <Input
          id="customer"
          required
          dir="auto"
          value={name ?? labels.customerDefault}
          onChange={(event) => {
            setName(event.target.value)
            setSaved(false)
          }}
        />
      </Field>
      <div className="grid gap-4 @sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="total">{labels.totalLabel}</FieldLabel>
          <MoneyInput
            id="total"
            key={locale}
            required
            min={1}
            value={amount}
            onValueChange={(value) => {
              setAmount(value)
              setSaved(false)
            }}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="delivery">{labels.deliveryLabel}</FieldLabel>
          <DatePicker
            id="delivery"
            className="w-full"
            value={date}
            onValueChange={(value) => {
              setDate(value)
              setSaved(false)
            }}
          />
        </Field>
      </div>
      <div className="flex items-center justify-between gap-3">
        <FieldLabel htmlFor="express">{labels.expressLabel}</FieldLabel>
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
          {labels.submit}
        </Button>
      </div>
    </form>
  )
}
