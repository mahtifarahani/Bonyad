import { Field, FieldGroup, FieldLabel } from '@bonyad/ui/field'
import { MoneyInput } from '@bonyad/ui/money-input'

export default function MoneyInputCustomUnit() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="money-input-unit-fee">کارمزد بانکی</FieldLabel>
        <MoneyInput
          id="money-input-unit-fee"
          unit="ریال"
          defaultValue={50000}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="money-input-unit-usd">هزینهٔ ارزی</FieldLabel>
        <MoneyInput
          id="money-input-unit-usd"
          unit="دلار"
          decimal
          min={0}
          defaultValue={49.5}
        />
      </Field>
    </FieldGroup>
  )
}
