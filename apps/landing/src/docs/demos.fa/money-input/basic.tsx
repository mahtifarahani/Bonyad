import { useState } from 'react'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'
import { useLocale } from '@bonyad/ui/locale'
import { MoneyInput } from '@bonyad/ui/money-input'

export default function MoneyInputBasic() {
  const [total, setTotal] = useState<number | null>(1250000)
  const { formatMoney } = useLocale()

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="money-input-basic-total">مبلغ سفارش</FieldLabel>
      <MoneyInput
        id="money-input-basic-total"
        value={total}
        onValueChange={setTotal}
      />
      <FieldDescription>
        {total != null
          ? `مبلغ ثبت‌شده: ${formatMoney(total)}`
          : 'مبلغی وارد نشده است.'}
      </FieldDescription>
    </Field>
  )
}
