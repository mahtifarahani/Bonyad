import { Field, FieldGroup, FieldLabel } from '@bonyad/ui/field'
import { MoneyInput } from '@bonyad/ui/money-input'

export default function MoneyInputCustomUnit() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="money-input-unit-fee">Bank fee</FieldLabel>
        <MoneyInput id="money-input-unit-fee" unit="EUR" defaultValue={25} />
      </Field>
      <Field>
        <FieldLabel htmlFor="money-input-unit-rate">Shipping rate</FieldLabel>
        <MoneyInput
          id="money-input-unit-rate"
          unit="USD / kg"
          decimal
          min={0}
          defaultValue={4.5}
        />
      </Field>
    </FieldGroup>
  )
}
