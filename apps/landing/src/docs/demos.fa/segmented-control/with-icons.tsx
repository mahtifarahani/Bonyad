import { Field, FieldLabel } from '@bonyad/ui/field'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@bonyad/ui/segmented-control'
import { IconLayoutGrid, IconList, IconTable } from '@tabler/icons-react'

export default function SegmentedControlWithIcons() {
  return (
    <Field className="w-fit">
      <FieldLabel id="sc-icons-label">نحوهٔ نمایش</FieldLabel>
      <SegmentedControl
        aria-labelledby="sc-icons-label"
        defaultValue="table"
        size="sm"
      >
        <SegmentedControlItem value="table">
          <IconTable aria-hidden="true" />
          جدول
        </SegmentedControlItem>
        <SegmentedControlItem value="list">
          <IconList aria-hidden="true" />
          فهرست
        </SegmentedControlItem>
        <SegmentedControlItem value="grid">
          <IconLayoutGrid aria-hidden="true" />
          کارت
        </SegmentedControlItem>
      </SegmentedControl>
    </Field>
  )
}
