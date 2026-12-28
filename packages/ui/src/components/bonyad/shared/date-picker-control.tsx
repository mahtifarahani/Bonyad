'use client'

import { createChange, definePrimitive } from '@ui-sdk/core'
import { type PartProps, usePart, usePrimitive } from '@ui-sdk/react/primitive'
import * as React from 'react'
import * as dateFns from 'date-fns'
import * as jalali from 'date-fns-jalali'
import { dateMatchModifiers, type Matcher } from 'react-day-picker'

import { useLocale } from '@/components/bonyad/locale'
import { useLabelFor } from '@/components/bonyad/shared/use-label-for'
import { parseValidISODate } from '@/components/bonyad/shared/valid-date'
import { Button } from '@/components/ui/button'
import { resolveLocale } from '@/lib/locale'

/** An ISO date, or `[from, to]` for a range, whose `to` is `null` until the second click. */
type PickerValue = string | null | [from: string, to: string | null]

/** The calendar's limits, which a value set from outside the calendar has to keep too. */
type CalendarLimits = {
  disabled?: Matcher | Matcher[]
  hidden?: Matcher | Matcher[]
  startMonth?: Date
  endMonth?: Date
  required?: boolean
  min?: number
  max?: number
  excludeDisabled?: boolean
}

type DatePickerControlOptions = {
  mode: 'single' | 'range'
  /** Always given: the picker holds the value. */
  value: PickerValue
  onValueChange: (value: PickerValue) => void
  disabled?: boolean
  /** Why a value can't be picked, or `undefined` when it can. */
  problem: (value: PickerValue) => string | undefined
}

/**
 * What an agent sees of a date picker: its value as ISO dates, set without opening the calendar.
 * A person's pick goes through it too, so undoing an agent's change knows what came after it.
 */
const datePicker = definePrimitive({
  name: 'date-picker',
  options: {
    mode: 'string',
    value: 'value',
    onValueChange: 'callback',
    disabled: 'boolean',
    problem: 'value',
  },
  state: ({ mode, value, disabled }: DatePickerControlOptions) => ({
    mode,
    value,
    disabled: !!disabled,
  }),
  controlled: ['value'],
  sync: ({ mode, value, disabled }) => ({ mode, value, disabled: !!disabled }),
  api: (context) => {
    const change = createChange(context)
    const setValue = (value: PickerValue) => {
      if (context.element('trigger')?.matches(':disabled')) return false
      const problem = context.options().problem(value)
      // UI SDK's bridge hands the message to the agent.
      if (problem) throw new Error(problem)
      return change('value', value, { reason: 'imperative' })
    }
    return {
      setValue,
      clear: () => setValue(null),
      /** A person's pick in the calendar, which keeps the limits itself. */
      pick: (value: PickerValue, event?: Event) =>
        change('value', value, { reason: 'item-press', event }),
    }
  },
  // Not `root`: the button on the same element stays the one a press goes to.
  slots: (slot) => ({ trigger: slot({}) }),
  agent: { actions: ['setValue', 'clear'] },
})

/** Why the calendar wouldn't let a person pick this value. */
function useProblem(mode: 'single' | 'range', limits: CalendarLimits = {}) {
  const { locale } = useLocale()
  return (value: PickerValue): string | undefined => {
    if (value === null)
      return limits.required ? 'A date is required here.' : undefined
    const texts: unknown[] =
      mode === 'range' && Array.isArray(value)
        ? value.filter((text) => text !== null)
        : [value]
    const dates: Date[] = []
    const { startOfMonth, endOfMonth } =
      resolveLocale(locale).calendar === 'persian' ? jalali : dateFns
    for (const text of texts) {
      const date =
        typeof text === 'string' ? parseValidISODate(text) : undefined
      if (!date)
        return `${JSON.stringify(text)} is not a date. Send a Gregorian ISO date, like "2030-03-12".`
      if (
        dateMatchModifiers(
          date,
          [limits.disabled ?? [], limits.hidden ?? []].flat(),
        ) ||
        (limits.startMonth && date < startOfMonth(limits.startMonth)) ||
        (limits.endMonth && date > endOfMonth(limits.endMonth))
      )
        return `${String(text)} can't be picked here.`
      dates.push(date)
    }
    if (mode === 'single') return undefined
    const [from, to] = dates
    if (!from) return 'A range needs its first date.'
    if (!to) return undefined
    const days = dateFns.differenceInCalendarDays(to, from)
    if (days < 0) return 'The range ends before it starts.'
    if (limits.min && days < limits.min)
      return `The two dates must be at least ${limits.min} days apart.`
    if (limits.max && days > limits.max)
      return `The two dates can be at most ${limits.max} days apart.`
    if (
      limits.excludeDisabled &&
      limits.disabled &&
      dateFns
        .eachDayOfInterval({ start: from, end: to })
        .some((date) => dateMatchModifiers(date, limits.disabled!))
    )
      return "The range has a day that can't be picked."
    return undefined
  }
}

export function useDatePickerControl({
  limits,
  ...options
}: Omit<DatePickerControlOptions, 'problem'> & {
  /** The app's `calendarProps`. */
  limits: CalendarLimits | undefined
}) {
  const problem = useProblem(options.mode, limits)
  return usePrimitive(datePicker, { ...options, problem })
}

/**
 * The pickers' button, bound to what `useDatePickerControl` returned. A button's label replaces its
 * content as its name, so the chosen date (the element with `valueId`) is added to the label. Mark that
 * element `data-agent-secret`: an agent then finds the picker by its label alone, and reads the date only
 * where it may.
 */
export function DatePickerButton({
  handle,
  valueId,
  id,
  'aria-labelledby': labelledby,
  ...props
}: React.ComponentProps<typeof Button> & {
  handle: ReturnType<typeof useDatePickerControl>
  valueId: string | undefined
}) {
  const label = props['aria-label']
  const labelFor = useLabelFor(id, !!(labelledby || label))
  const name = labelledby ?? (label ? id : labelFor)
  return usePart(
    handle,
    'trigger',
    {},
    {
      render: (
        <Button
          variant="outline"
          {...props}
          id={id}
          aria-labelledby={name && valueId ? `${name} ${valueId}` : labelledby}
        />
      ),
    } as PartProps<'button'>,
    'button',
  )
}
