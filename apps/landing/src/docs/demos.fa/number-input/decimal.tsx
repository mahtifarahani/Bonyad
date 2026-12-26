import { useState } from 'react'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'
import { NumberInput } from '@bonyad/ui/number-input'

export default function NumberInputDecimal() {
  const [weight, setWeight] = useState<number | null>(2.5)

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="number-input-decimal-weight">
        وزن بسته (کیلوگرم)
      </FieldLabel>
      <NumberInput
        id="number-input-decimal-weight"
        decimal
        min={0}
        step={0.5}
        value={weight}
        onValueChange={setWeight}
      />
      <FieldDescription>
        با کلیدهای جهت‌نما در گام‌های ۰٫۵ تغییر می‌کند.
      </FieldDescription>
    </Field>
  )
}
