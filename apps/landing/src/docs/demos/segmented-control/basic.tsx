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
      <FieldLabel id="sc-basic-label">Billing period</FieldLabel>
      <SegmentedControl
        aria-labelledby="sc-basic-label"
        value={period}
        onValueChange={(next) => setPeriod(next)}
      >
        <SegmentedControlItem value="daily">Daily</SegmentedControlItem>
        <SegmentedControlItem value="weekly">Weekly</SegmentedControlItem>
        <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
      </SegmentedControl>
    </Field>
  )
}
