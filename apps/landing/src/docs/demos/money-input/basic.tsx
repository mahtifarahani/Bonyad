import { useState } from 'react'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'
import { useLocale } from '@bonyad/ui/locale'
import { MoneyInput } from '@bonyad/ui/money-input'

export default function MoneyInputBasic() {
  const [total, setTotal] = useState<number | null>(1250)
  const { formatMoney } = useLocale()

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="money-input-basic-total">Order total</FieldLabel>
      <MoneyInput
        id="money-input-basic-total"
        value={total}
        onValueChange={setTotal}
      />
      <FieldDescription>
        {total != null
          ? `Saved amount: ${formatMoney(total)}`
          : 'No amount entered.'}
      </FieldDescription>
    </Field>
  )
}
