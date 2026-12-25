import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { DatePicker } from '@bonyad/ui/date-picker'
import { DateRangePicker } from '@bonyad/ui/date-range-picker'
import { DirectionProvider } from '@bonyad/ui/direction'
import { Field, FieldGroup, FieldLabel } from '@bonyad/ui/field'
import type { UiStrings } from '@bonyad/ui/lib/ui-strings'
import { LocaleProvider, useLocale } from '@bonyad/ui/locale'
import { MoneyInput } from '@bonyad/ui/money-input'
import { NumberStepper } from '@bonyad/ui/number-stepper'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { STORY_TODAY } from './fixtures'

const meta = {
  title: 'Bonyad/Locale',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const GERMAN_STRINGS: Partial<UiStrings> = {
  Close: 'Schließen',
  Clear: 'Löschen',
  Decrease: 'Verringern',
  Increase: 'Erhöhen',
  Today: 'Heute',
  'Pick a date': 'Datum wählen',
  'Pick a date range': 'Zeitraum wählen',
  'Choose the month': 'Monat wählen',
  'Choose the year': 'Jahr wählen',
  'Go to previous month': 'Zum vorherigen Monat',
  'Go to next month': 'Zum nächsten Monat',
}

const ARABIC_STRINGS: Partial<UiStrings> = {
  Close: 'إغلاق',
  Clear: 'مسح',
  Decrease: 'تقليل',
  Increase: 'زيادة',
  Today: 'اليوم',
  'Pick a date': 'اختر تاريخًا',
  'Pick a date range': 'اختر نطاق تاريخ',
  'Choose the month': 'اختر الشهر',
  'Choose the year': 'اختر السنة',
  'Go to previous month': 'الانتقال إلى الشهر السابق',
  'Go to next month': 'الانتقال إلى الشهر التالي',
}

interface LocaleCardLabels {
  title: string
  description: string
  date: string
  range?: string
  money: string
  quantity: string
  summaryAmount: number
}

function LocaleSummaryLine({ amount }: { amount: number }) {
  const { formatMoney, formatDate, formatRelative } = useLocale()
  return (
    <p className="border-t pt-3 text-xs text-muted-foreground">
      {formatMoney(amount)} · {formatDate('2026-12-01')} ·{' '}
      {formatRelative('2026-11-28', STORY_TODAY)}
    </p>
  )
}

function LocaleSampleCard({
  idPrefix,
  dir,
  locale,
  currency,
  strings,
  labels,
}: {
  idPrefix: string
  dir: 'rtl' | 'ltr'
  locale: string
  currency?: string
  strings?: Partial<UiStrings>
  labels: LocaleCardLabels
}) {
  return (
    <DirectionProvider direction={dir}>
      <LocaleProvider locale={locale} currency={currency} strings={strings}>
        <div dir={dir} lang={locale}>
          <Card>
            <CardHeader>
              <CardTitle>{labels.title}</CardTitle>
              <CardDescription>{labels.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor={`${idPrefix}-date`}>
                    {labels.date}
                  </FieldLabel>
                  <DatePicker
                    id={`${idPrefix}-date`}
                    defaultValue="2026-12-03"
                    calendarProps={{ today: STORY_TODAY }}
                  />
                </Field>
                {labels.range && (
                  <Field>
                    <FieldLabel htmlFor={`${idPrefix}-range`}>
                      {labels.range}
                    </FieldLabel>
                    <DateRangePicker
                      id={`${idPrefix}-range`}
                      defaultValue={{ from: '2026-12-01', to: '2026-12-10' }}
                      calendarProps={{ today: STORY_TODAY }}
                    />
                  </Field>
                )}
                <Field>
                  <FieldLabel htmlFor={`${idPrefix}-money`}>
                    {labels.money}
                  </FieldLabel>
                  <MoneyInput id={`${idPrefix}-money`} defaultValue={1250000} />
                </Field>
                <Field>
                  <FieldLabel htmlFor={`${idPrefix}-qty`}>
                    {labels.quantity}
                  </FieldLabel>
                  <NumberStepper
                    id={`${idPrefix}-qty`}
                    min={1}
                    max={20}
                    defaultValue={3}
                  />
                </Field>
              </FieldGroup>
              <LocaleSummaryLine amount={labels.summaryAmount} />
            </CardContent>
          </Card>
        </div>
      </LocaleProvider>
    </DirectionProvider>
  )
}

/** German (LTR, EUR), Egyptian Arabic (RTL, EGP) and Persian (RTL, toman) side by side. */
export const SideBySide: Story = {
  render: () => (
    <div className="grid gap-4 lg:grid-cols-3">
      <LocaleSampleCard
        idPrefix="de"
        dir="ltr"
        locale="de-DE"
        currency="EUR"
        strings={GERMAN_STRINGS}
        labels={{
          title: 'Deutsch',
          description: 'de-DE · LTR · EUR',
          date: 'Lieferdatum',
          range: 'Berichtszeitraum',
          money: 'Betrag',
          quantity: 'Menge',
          summaryAmount: 1250.5,
        }}
      />
      <LocaleSampleCard
        idPrefix="ar"
        dir="rtl"
        locale="ar-EG"
        currency="EGP"
        strings={ARABIC_STRINGS}
        labels={{
          title: 'العربية',
          description: 'ar-EG · RTL · EGP',
          date: 'تاريخ التسليم',
          range: 'فترة التقرير',
          money: 'المبلغ',
          quantity: 'الكمية',
          summaryAmount: 1250.5,
        }}
      />
      <LocaleSampleCard
        idPrefix="fa"
        dir="rtl"
        locale="fa-IR"
        labels={{
          title: 'فارسی',
          description: 'fa-IR · RTL · تومان',
          date: 'تاریخ تحویل',
          range: 'بازهٔ گزارش',
          money: 'مبلغ',
          quantity: 'تعداد',
          summaryAmount: 1250000,
        }}
      />
    </div>
  ),
}

/** Direction and language are set separately: Persian in LTR and English in RTL. */
export const IndependentDirection: Story = {
  render: () => (
    <div className="grid gap-4 md:grid-cols-2">
      <LocaleSampleCard
        idPrefix="fa-ltr"
        dir="ltr"
        locale="fa-IR"
        labels={{
          title: 'فارسی (چپ‌به‌راست)',
          description: 'fa-IR · LTR',
          date: 'تاریخ تحویل',
          money: 'مبلغ',
          quantity: 'تعداد',
          summaryAmount: 1250000,
        }}
      />
      <LocaleSampleCard
        idPrefix="en-rtl"
        dir="rtl"
        locale="en-US"
        currency="USD"
        labels={{
          title: 'English (right-to-left)',
          description: 'en-US · RTL · USD',
          date: 'Delivery date',
          money: 'Amount',
          quantity: 'Quantity',
          summaryAmount: 1250.5,
        }}
      />
    </div>
  ),
}
