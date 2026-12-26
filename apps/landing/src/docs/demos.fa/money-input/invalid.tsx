import { Field, FieldError, FieldLabel } from '@bonyad/ui/field'
import { MoneyInput } from '@bonyad/ui/money-input'

export default function MoneyInputInvalid() {
  return (
    <Field data-invalid className="w-full max-w-sm">
      <FieldLabel htmlFor="money-input-invalid-discount">تخفیف</FieldLabel>
      <MoneyInput
        id="money-input-invalid-discount"
        aria-invalid
        defaultValue={99999999}
      />
      <FieldError>تخفیف از مبلغ سفارش بیشتر است.</FieldError>
    </Field>
  )
}
