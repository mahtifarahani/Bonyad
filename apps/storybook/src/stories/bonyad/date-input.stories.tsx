import { DateInput } from '@bonyad/ui/date-input'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@bonyad/ui/field'
import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

const meta = {
  title: 'Bonyad/Date Input',
  component: DateInput,
  decorators: [(Story) => <div className="w-80 p-6">{Story()}</div>],
} satisfies Meta<typeof DateInput>

export default meta
type Story = StoryObj<typeof meta>

function DateInputStates() {
  const [birthDate, setBirthDate] = useState<string | null>('1992-03-20')
  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="birth-date">تاریخ تولد</FieldLabel>
        <DateInput
          id="birth-date"
          value={birthDate}
          onValueChange={setBirthDate}
        />
        <FieldDescription dir="ltr" className="text-end">
          value: {String(birthDate)}
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="hire-date">تاریخ استخدام</FieldLabel>
        <DateInput id="hire-date" />
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="invoice-date">تاریخ فاکتور</FieldLabel>
        <DateInput
          id="invoice-date"
          aria-invalid
          max="2026-12-01"
          defaultValue="2026-12-27"
        />
        <FieldError>تاریخ فاکتور نمی‌تواند بعد از امروز باشد.</FieldError>
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="created-at">تاریخ ثبت</FieldLabel>
        <DateInput id="created-at" disabled defaultValue="2026-12-01" />
      </Field>
      <Field>
        <FieldLabel htmlFor="contract-date">تاریخ قرارداد</FieldLabel>
        <DateInput id="contract-date" readOnly defaultValue="2026-10-23" />
      </Field>
    </FieldGroup>
  )
}

export const AllStates: Story = { render: () => <DateInputStates /> }

/** The same date in each language: its calendar, its digits and the order it writes the parts in. */
export const Languages: Story = {
  render: () => (
    <FieldGroup>
      {[
        ['fa-IR', 'rtl', 'فارسی'],
        ['ar-EG', 'rtl', 'العربية'],
        ['en-US', 'ltr', 'English'],
        ['de-DE', 'ltr', 'Deutsch'],
      ].map(([locale, dir, name]) => (
        <DirectionProvider key={locale} direction={dir as 'rtl' | 'ltr'}>
          <LocaleProvider locale={locale}>
            <Field dir={dir} lang={locale}>
              <FieldLabel htmlFor={`date-${locale}`}>{name}</FieldLabel>
              <DateInput id={`date-${locale}`} defaultValue="2026-12-27" />
            </Field>
          </LocaleProvider>
        </DirectionProvider>
      ))}
    </FieldGroup>
  ),
}
