'use client'

import * as React from 'react'
import {
  createTimeInputController as createController,
  TimeInputSegment,
  TimeInput as UiSdkTimeInput,
} from '@ui-sdk/react/time-input'

import {
  type ProblemProps,
  useSegmentedInput,
} from '@/components/bonyad/shared/segmented-input'
import { useUiStrings } from '@/lib/ui-strings'

type TimeInputProps = Omit<
  React.ComponentProps<typeof UiSdkTimeInput>,
  'children' | 'className' | 'style' | 'render'
> &
  ProblemProps & {
    className?: string
    style?: React.CSSProperties
  }

/**
 * A time typed part by part: UI SDK's Time Input. The clock and the digits follow `LocaleProvider`:
 * 24 hours in `fa-IR` (۱۴:۳۰) or `de-DE` (14:30), AM and PM in `en-US` (02:30 PM); `hourCycle` picks
 * one. Typing accepts Persian, Arabic and Latin digits everywhere.
 *
 * The value is a 24-hour time (`"14:30"`) in every language, or `null` until every part is filled.
 * A time before `min` or after `max` is shown as invalid, not changed. `id` and `aria-invalid` go to
 * the parts, so `FieldLabel htmlFor` names the group and focuses its first part. `onProblemChange`
 * says when it is half typed or out of range: don't save then.
 *
 * @example
 * <Field>
 *   <FieldLabel htmlFor="opens-at">ساعت شروع کار</FieldLabel>
 *   <TimeInput id="opens-at" value={time} onValueChange={setTime} />
 * </Field>
 *
 * @example
 * // Working hours, on a 12-hour clock
 * <TimeInput aria-label="Pickup time" hourCycle={12} min="09:00" max="17:30" defaultValue="14:30" />
 */
function TimeInput({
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
  ...props
}: TimeInputProps) {
  const strings = useUiStrings()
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
    TimeInputSegment,
    {
      incomplete: strings['Enter a whole time'],
      unavailable: strings['This time is not available'],
    },
  )
  return <UiSdkTimeInput {...props} {...root} readOnly={readOnly} />
}

/**
 * Reads and sets a `TimeInput` from outside it, for a button beside the field.
 *
 * @example
 * const [opensAt] = useState(() => createTimeInputController())
 *
 * <TimeInput aria-label="ساعت شروع" controller={opensAt} />
 * <Button onClick={() => opensAt.setValue('09:00')}>شروع روز کاری</Button>
 */
const createTimeInputController = createController

export { createTimeInputController, TimeInput }
export type { TimeInputProps }
