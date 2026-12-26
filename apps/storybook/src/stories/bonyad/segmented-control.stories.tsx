import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@bonyad/ui/field'
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@bonyad/ui/segmented-control'
import { IconLayoutGrid, IconList, IconTable } from '@tabler/icons-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

const meta = {
  title: 'Bonyad/Segmented Control',
  component: SegmentedControl,
  decorators: [(Story) => <div className="max-w-md p-6">{Story()}</div>],
} satisfies Meta<typeof SegmentedControl>

export default meta
type Story = StoryObj<typeof meta>

function SegmentedControlStates() {
  const [period, setPeriod] = useState<string | null>('monthly')
  const [view, setView] = useState<string | null>('table')

  return (
    <FieldGroup>
      <Field>
        <FieldLabel id="sc-period-label">دورهٔ تسویه</FieldLabel>
        <SegmentedControl
          aria-labelledby="sc-period-label"
          value={period}
          onValueChange={(next) => setPeriod(next)}
        >
          <SegmentedControlItem value="daily">روزانه</SegmentedControlItem>
          <SegmentedControlItem value="weekly">هفتگی</SegmentedControlItem>
          <SegmentedControlItem value="monthly">ماهانه</SegmentedControlItem>
        </SegmentedControl>
        <FieldDescription>
          زمان واریز خودکار درآمد به حساب بانکی.
        </FieldDescription>
      </Field>

      <Field>
        <FieldLabel id="sc-view-label">نحوهٔ نمایش سفارش‌ها</FieldLabel>
        <SegmentedControl
          aria-labelledby="sc-view-label"
          size="sm"
          value={view}
          onValueChange={(next) => setView(next)}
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

      <Field>
        <FieldLabel id="sc-vertical-label">چیدمان عمودی</FieldLabel>
        <SegmentedControl
          aria-labelledby="sc-vertical-label"
          orientation="vertical"
          defaultValue="standard"
        >
          <SegmentedControlItem value="standard">
            ارسال عادی
          </SegmentedControlItem>
          <SegmentedControlItem value="express">
            ارسال فوری
          </SegmentedControlItem>
          <SegmentedControlItem value="pickup" disabled>
            تحویل حضوری
          </SegmentedControlItem>
        </SegmentedControl>
      </Field>

      <Field data-invalid>
        <FieldLabel id="sc-invalid-label">نوع فاکتور</FieldLabel>
        <SegmentedControl aria-labelledby="sc-invalid-label" aria-invalid>
          <SegmentedControlItem value="personal">حقیقی</SegmentedControlItem>
          <SegmentedControlItem value="company">حقوقی</SegmentedControlItem>
        </SegmentedControl>
        <FieldError>لطفاً نوع فاکتور را انتخاب کنید.</FieldError>
      </Field>

      <Field data-disabled>
        <FieldLabel id="sc-disabled-label">محیط اجرا</FieldLabel>
        <SegmentedControl
          aria-labelledby="sc-disabled-label"
          defaultValue="prod"
          disabled
        >
          <SegmentedControlItem value="sandbox">آزمایشی</SegmentedControlItem>
          <SegmentedControlItem value="prod">عملیاتی</SegmentedControlItem>
        </SegmentedControl>
      </Field>
    </FieldGroup>
  )
}

export const AllStates: Story = {
  render: () => <SegmentedControlStates />,
}
