'use client'

import * as React from 'react'
import {
  createDateInputController as createController,
  DateInputSegment,
  DateInput as UiSdkDateInput,
} from '@ui-sdk/react/date-input'

import { useLocale } from '@/components/bonyad/locale'
import {
  JalaliDateInput,
  JalaliDateInputSegment,
} from '@/components/bonyad/shared/jalali-date-input'
import {
  type ProblemProps,
  useSegmentedInput,
} from '@/components/bonyad/shared/segmented-input'
import { resolveLocale } from '@/lib/locale'
import { useUiStrings } from '@/lib/ui-strings'

type DateInputProps = Omit<
  React.ComponentProps<typeof UiSdkDateInput>,
  'granularity' | 'hourCycle' | 'children' | 'className' | 'style' | 'render'
> &
  ProblemProps & {
    className?: string
    style?: React.CSSProperties
  }

/**
 * A date typed part by part: UI SDK's Date Input, for a date people know by heart (a birthday, an
 * invoice's date). The calendar, the order of the parts and the digits follow `LocaleProvider`:
 * Jalali in `fa-IR` (۱۴۰۵/۱۰/۰۶), Gregorian in `en-US` (12/27/2026) or `de-DE` (27.12.2026). Typing
 * accepts Persian, Arabic and Latin digits everywhere, and a whole date can be pasted.
 *
 * The value is an ISO date (`yyyy-MM-dd`) in every language, or `null` until every part is filled.
 * `min` and `max` are ISO dates too: a date outside them is shown as invalid, not changed. `id` and
 * `aria-invalid` go to the parts, so `FieldLabel htmlFor` names the group and focuses its first part.
 * `onProblemChange` says when it is half typed or out of range: don't save then. To pick from a calendar
 * use `DatePicker`.
 *
 * @example
 * <Field>
 *   <FieldLabel htmlFor="birth-date">تاریخ تولد</FieldLabel>
 *   <DateInput id="birth-date" value={date} onValueChange={setDate} />
 * </Field>
 *
 * @example
 * // Only days up to today
 * <DateInput aria-label="تاریخ فاکتور" max={toISODate(new Date())} defaultValue="2026-12-27" />
 */
function DateInput({
  id,
  className,
  ref,
  locale: localeProp,
  onBlur,
  disabled,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-invalid': ariaInvalid,
  readOnly,
  onProblemChange,
  ...props
}: DateInputProps) {
  const strings = useUiStrings()
  const { locale: appLocale } = useLocale()
  const locale = localeProp ?? appLocale
  const jalali = resolveLocale(locale).calendar === 'persian'
  const messages = {
    incomplete: strings['Enter a whole date'],
    unavailable: strings['This date is not available'],
  }
  const root = useSegmentedInput(
    {
      id,
      className,
      ref,
      locale,
      onBlur,
      disabled,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      'aria-invalid': ariaInvalid,
      readOnly,
      onProblemChange,
    },
    jalali ? JalaliDateInputSegment : DateInputSegment,
    messages,
  )

  return jalali ? (
    <JalaliDateInput
      {...props}
      {...root}
      readOnly={readOnly}
      messages={messages}
    />
  ) : (
    <UiSdkDateInput {...props} {...root} readOnly={readOnly} />
  )
}

/**
 * Reads and sets a `DateInput` from outside it, for a button beside the field.
 *
 * @example
 * const [dueDate] = useState(() => createDateInputController())
 *
 * <DateInput aria-label="سررسید" controller={dueDate} />
 * <Button onClick={() => dueDate.setValue(toISODate(new Date()))}>امروز</Button>
 */
const createDateInputController = createController

export { createDateInputController, DateInput }
export type { DateInputProps }
