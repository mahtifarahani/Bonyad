import { DatePicker } from '@bonyad/ui/date-picker'
import {
  DateRangePicker,
  type DateRangeValue,
} from '@bonyad/ui/date-range-picker'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@bonyad/ui/field'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { STORY_TODAY } from './fixtures'

const meta = {
  title: 'Bonyad/Date Picker',
  component: DatePicker,
  args: { calendarProps: { today: STORY_TODAY } },
  decorators: [(Story) => <div className="w-80 p-6">{Story()}</div>],
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {
  render: (args) => (
    <Field>
      <FieldLabel htmlFor="delivery-date">تاریخ تحویل</FieldLabel>
      <DatePicker id="delivery-date" {...args} />
    </Field>
  ),
}

function ControlledDatePicker(args: React.ComponentProps<typeof DatePicker>) {
  const [value, setValue] = useState<string | null>('2026-12-01')
  return (
    <Field>
      <FieldLabel htmlFor="delivery-date">تاریخ تحویل</FieldLabel>
      <DatePicker
        id="delivery-date"
        {...args}
        value={value}
        onValueChange={setValue}
      />
      <FieldDescription dir="ltr" className="text-end">
        value: {String(value)}
      </FieldDescription>
    </Field>
  )
}

export const WithValue: Story = {
  render: (args) => <ControlledDatePicker {...args} />,
}

export const Invalid: Story = {
  render: (args) => (
    <Field data-invalid>
      <FieldLabel htmlFor="delivery-date">تاریخ تحویل</FieldLabel>
      <DatePicker id="delivery-date" aria-invalid {...args} />
      <FieldError>تاریخ تحویل را انتخاب کنید.</FieldError>
    </Field>
  ),
}

export const Disabled: Story = {
  render: (args) => (
    <Field data-disabled>
      <FieldLabel htmlFor="delivery-date">تاریخ تحویل</FieldLabel>
      <DatePicker
        id="delivery-date"
        disabled
        defaultValue="2026-12-01"
        {...args}
      />
    </Field>
  ),
}

function ControlledDateRangePicker() {
  const [value, setValue] = useState<DateRangeValue | null>({
    from: '2026-12-01',
    to: '2026-12-10',
  })
  return (
    <Field>
      <FieldLabel htmlFor="report-range">بازهٔ گزارش</FieldLabel>
      <DateRangePicker
        id="report-range"
        value={value}
        onValueChange={setValue}
        calendarProps={{ today: STORY_TODAY }}
      />
    </Field>
  )
}

export const Range: Story = { render: () => <ControlledDateRangePicker /> }
