import { Field, FieldError, FieldLabel } from '@bonyad/ui/field'
import { MoneyInput } from '@bonyad/ui/money-input'

export default function MoneyInputInvalid() {
  return (
    <Field data-invalid className="w-full max-w-sm">
      <FieldLabel htmlFor="money-input-invalid-discount">Discount</FieldLabel>
      <MoneyInput
        id="money-input-invalid-discount"
        aria-invalid
        defaultValue={9999}
      />
      <FieldError>The discount is more than the order total.</FieldError>
    </Field>
  )
}
