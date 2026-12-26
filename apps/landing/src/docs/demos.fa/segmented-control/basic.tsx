import { Field, FieldLabel } from '@bonyad/ui/field'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@bonyad/ui/segmented-control'
import { useState } from 'react'

export default function SegmentedControlBasic() {
  const [period, setPeriod] = useState<string | null>('monthly')

  return (
    <Field className="w-fit">
      <FieldLabel id="sc-basic-label">دورهٔ تسویه</FieldLabel>
      <SegmentedControl
        aria-labelledby="sc-basic-label"
        value={period}
        onValueChange={(next) => setPeriod(next)}
      >
        <SegmentedControlItem value="daily">روزانه</SegmentedControlItem>
        <SegmentedControlItem value="weekly">هفتگی</SegmentedControlItem>
        <SegmentedControlItem value="monthly">ماهانه</SegmentedControlItem>
      </SegmentedControl>
    </Field>
  )
}
