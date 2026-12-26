import { useState } from 'react'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'
import { NumberInput } from '@bonyad/ui/number-input'

export default function NumberInputBasic() {
  const [stock, setStock] = useState<number | null>(1250000)

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="number-input-basic-stock">موجودی انبار</FieldLabel>
      <NumberInput
        id="number-input-basic-stock"
        grouping
        value={stock}
        onValueChange={setStock}
      />
      <FieldDescription>
        ارقام فارسی و لاتین هر دو پذیرفته می‌شوند.
      </FieldDescription>
    </Field>
  )
}
