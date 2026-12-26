import { useState } from 'react'
import { ColorPicker } from '@bonyad/ui/color-picker'
import { Field, FieldLabel } from '@bonyad/ui/field'

export default function ColorPickerBasic() {
  const [color, setColor] = useState('#0ea5e9')

  return (
    <Field className="w-full max-w-64">
      <FieldLabel htmlFor="color-picker-basic-brand">Brand color</FieldLabel>
      <ColorPicker
        id="color-picker-basic-brand"
        value={color}
        onValueChange={setColor}
      />
    </Field>
  )
}
