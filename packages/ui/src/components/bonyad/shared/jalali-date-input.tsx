'use client'

import { createChange, definePrimitive, elements, isRTL } from '@ui-sdk/core'
import type {
  DateInputChangeOptions,
  DateInputOptions,
  DateInputSegmentData,
  DateInputValueChangeReason,
  DateMatchers,
} from '@ui-sdk/core/date-input'
import { type PartProps, usePart, usePrimitive } from '@ui-sdk/react/primitive'
import {
  getDate,
  getDaysInMonth,
  getMonth,
  getYear,
  newDate,
} from 'date-fns-jalali'

import { parseValidISODate } from '@/components/bonyad/shared/valid-date'
import { toISODate, toLatinDigits } from '@/lib/locale'
import { parseJalaliDate } from '@/lib/persian'

/**
 * UI SDK's Date Input in the Jalali calendar. UI SDK's own is Gregorian by design (its month
 * lengths, steps and layout are not options), so this is a second primitive on the same kernel, with
 * the same parts, `data-slot` names, keyboard, controller and agent actions. Digits are Latin here,
 * as in UI SDK's: `shared/segmented-input.tsx` shows and reads the locale's.
 */

type Unit = 'year' | 'month' | 'day'
type Fields = Record<Unit, number | null>
type JalaliDateInputOptions = Omit<
  DateInputOptions,
  'granularity' | 'hourCycle' | 'debug'
> & {
  /** The texts the browser shows when its form can't submit. */
  messages?: { incomplete: string; unavailable: string }
}
type State = {
  value: string | null
  initial: string | null
  /** What the parts hold, which may be no whole date yet, and the value they were typed over. */
  fields: Fields
  fieldsFor: string
  /** The part being typed in, and what was typed so far. */
  typing: { unit: Unit; text: string } | null
  locale: string
  min: string | undefined
  max: string | undefined
  unavailable: DateMatchers | undefined
  disabled: boolean
  readOnly: boolean
  required: boolean
  name: string | undefined
  form: string | undefined
  messages: JalaliDateInputOptions['messages']
}

const EMPTY: Fields = { year: null, month: null, day: null }
/** The last Jalali year whose dates still have a four-digit Gregorian year. */
const MAX_YEAR = 9377
const PAGE_STEPS: Record<Unit, number> = { year: 5, month: 3, day: 7 }

const isUnit = (type: string): type is Unit => type in EMPTY
const width = (unit: Unit) => (unit === 'year' ? 4 : 2)
const pad = (value: number, unit: Unit) =>
  String(value).padStart(width(unit), '0')

function fieldsOf(value: string | null): Fields {
  const date = value ? parseValidISODate(value) : undefined
  return date
    ? { year: getYear(date), month: getMonth(date) + 1, day: getDate(date) }
    : EMPTY
}

/** The days of the month the parts say; 30 Esfand is allowed until the year is known. */
const lastDay = ({ year, month }: Fields) =>
  month === null
    ? 31
    : getDaysInMonth(newDate(year === null ? 1403 : year, month - 1, 1))

const maxOf = (unit: Unit, fields: Fields) =>
  unit === 'year' ? MAX_YEAR : unit === 'month' ? 12 : lastDay(fields)

const clampDay = (fields: Fields): Fields =>
  fields.day === null
    ? fields
    : { ...fields, day: Math.min(fields.day, lastDay(fields)) }

const valueOf = ({ year, month, day }: Fields) =>
  year === null || month === null || day === null
    ? null
    : toISODate(newDate(year, month - 1, day))

const validValue = (value: string | null | undefined) =>
  value && parseValidISODate(value) ? value : null

function isUnavailable(
  date: string,
  matchers: DateMatchers | undefined,
): boolean {
  if (!matchers) return false
  return [matchers].flat().some((matcher) => {
    if (typeof matcher === 'string') return date === matcher
    if (typeof matcher === 'function') return matcher(date)
    if ('from' in matcher) return date >= matcher.from && date <= matcher.to
    if ('weekday' in matcher)
      return matcher.weekday.includes(parseValidISODate(date)!.getDay())
    return 'before' in matcher ? date < matcher.before : date > matcher.after
  })
}

const isInvalid = ({ value, min, max, unavailable }: State) =>
  value !== null &&
  ((!!min && value < min) ||
    (!!max && value > max) ||
    isUnavailable(value, unavailable))

/** The parts as typed, until the value changes to something else. */
const isEditing = (state: State) => state.fieldsFor === String(state.value)
const shownFields = (state: State) =>
  isEditing(state) ? state.fields : fieldsOf(state.value)
const typingOf = (state: State) => (isEditing(state) ? state.typing : null)

const isPartial = (state: State) =>
  state.value === null &&
  Object.values(shownFields(state)).some((field) => field !== null)

const layouts = new Map<
  string,
  { type: Unit | 'literal'; text: string; label: string }[]
>()

/** The parts in the locale's order, with the text between them. */
function layoutOf(locale: string) {
  let layout = layouts.get(locale)
  if (!layout) {
    const names = new Intl.DisplayNames(locale, { type: 'dateTimeField' })
    const parts = new Intl.DateTimeFormat(locale, {
      calendar: 'persian',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts()
    layout = parts
      // Without the era some locales add, and the text beside it.
      .slice(
        parts.findIndex((part) => isUnit(part.type)),
        parts.findLastIndex((part) => isUnit(part.type)) + 1,
      )
      .map(({ type, value }) =>
        isUnit(type)
          ? { type, text: '', label: names.of(type) ?? type }
          : {
              type: 'literal',
              text: value.replace(/[\u200e\u200f\u061c]/g, ''),
              label: '',
            },
      )
    layouts.set(locale, layout)
  }
  return layout
}

function segmentsOf(state: State): DateInputSegmentData[] {
  const fields = shownFields(state)
  const typing = typingOf(state)
  return layoutOf(state.locale).map(({ type, text, label }, index) => {
    if (type === 'literal')
      return {
        key: `literal-${index}`,
        type,
        text,
        label,
        value: null,
        min: 0,
        max: 0,
        empty: false,
        editable: false,
      }
    const value = fields[type]
    const typed = typing?.unit === type ? typing.text : undefined
    return {
      key: type,
      type,
      text: typed ?? (value === null ? '' : pad(value, type)),
      label,
      value,
      min: 1,
      max: maxOf(type, fields),
      empty: value === null && !typed,
      editable: true,
    }
  })
}

const settings = (options: JalaliDateInputOptions) => ({
  locale: options.locale ?? 'fa-IR',
  min: options.min,
  max: options.max,
  unavailable: options.unavailable,
  disabled: !!options.disabled,
  readOnly: !!options.readOnly,
  required: !!options.required,
  name: options.name,
  form: options.form,
  messages: options.messages,
})

const publicState = (state: State) => ({
  value: state.value,
  segments: segmentsOf(state),
  disabled: state.disabled,
  readOnly: state.readOnly,
  invalid: isInvalid(state),
})

const dataAttrs = (state: State) => ({
  'data-disabled': state.disabled ? '' : undefined,
  'data-readonly': state.readOnly ? '' : undefined,
  'data-required': state.required ? '' : undefined,
  'data-invalid': isInvalid(state) ? '' : undefined,
})

const jalaliDateInput = /* @__PURE__ */ definePrimitive({
  name: 'date-input',
  options: {
    value: 'string',
    defaultValue: 'string',
    onValueChange: 'callback',
    min: 'string',
    max: 'string',
    unavailable: 'list',
    locale: 'string',
    disabled: 'boolean',
    readOnly: 'boolean',
    required: 'boolean',
    name: 'string',
    form: 'string',
    controller: 'value',
    messages: 'value',
  },
  state: (options: JalaliDateInputOptions): State => {
    const value = validValue(options.value ?? options.defaultValue)
    return {
      ...settings(options),
      value,
      initial: validValue(options.defaultValue),
      fields: EMPTY,
      fieldsFor: '',
      typing: null,
    }
  },
  sync: (options) => ({
    ...settings(options),
    ...(options.value === undefined
      ? {}
      : { value: validValue(options.value) }),
  }),
  api: (context) => {
    const { store, options } = context
    const change = createChange(context)
    const editable = () => !store.get().disabled && !store.get().readOnly
    const inputs = () =>
      elements<{ segment: DateInputSegmentData }>(context, 'segment')
        .filter(({ props }) => props.segment.editable)
        .map(({ el, props }) => ({ el, unit: props.segment.type as Unit }))

    /** A form around it hears a change as it hears a native input's. */
    const notify = () =>
      queueMicrotask(() => {
        const input = elements(context, 'hidden-input')[0]?.el
        input?.dispatchEvent(new Event('input', { bubbles: true }))
        input?.dispatchEvent(new Event('change', { bubbles: true }))
      })

    function edit(
      fields: Fields,
      reason: DateInputValueChangeReason,
      event?: Event,
    ) {
      const next = valueOf(fields)
      const changed =
        next !== store.get().value && change('value', next, { reason, event })
      // For `next`: if the app doesn't take it, the parts show the value again.
      store.set({ fields, fieldsFor: String(next), typing: null })
      if (changed) notify()
      return changed || next === store.get().value
    }

    /** Holds what is typed so far, which no one hears of yet. */
    const hold = (fields: Fields, unit: Unit, text: string) =>
      store.set({
        fields: { ...fields, [unit]: Number(text) || null },
        fieldsFor: String(store.get().value),
        typing: { unit, text },
      })

    /** Ends typing: «۹» becomes ۰۹, and the date is reported. */
    function finish(event?: Event) {
      const state = store.get()
      if (typingOf(state))
        edit(clampDay(shownFields(state)), 'input-change', event)
    }

    function setValue(
      value: string | null,
      reason: DateInputValueChangeReason,
      event?: Event,
    ) {
      const next = validValue(value)
      if (value !== null && next === null) return false
      return edit(fieldsOf(next), reason, event)
    }

    function focus(from: HTMLElement, offset: number) {
      const list = inputs()
      const target = list[list.findIndex(({ el }) => el === from) + offset]
      target?.el.focus({ preventScroll: true })
      return target
    }

    function type(unit: Unit, el: HTMLElement, text: string, event?: Event) {
      let at: { unit: Unit; el: HTMLElement } | undefined = { unit, el }
      for (const char of text) {
        if (!at) return
        const state = store.get()
        const fields = shownFields(state)
        const typing = typingOf(state)
        const typed: string = typing?.unit === at.unit ? typing.text : ''
        if (/\d/.test(char)) {
          const max = maxOf(at.unit, { ...fields, day: null })
          const fits =
            typed.length < width(at.unit) && Number(typed + char) <= max
          const next = fits ? typed + char : char
          const number = Number(next)
          // A date is reported once, when its last part is whole: 3 of 31 is not the 3rd yet.
          hold(fields, at.unit, next)
          if (next.length < width(at.unit) && number * 10 <= max) continue
          finish(event)
          at = focus(at.el, 1)
        } else if (/[\s/.,:\-–]/.test(char) && typed) {
          finish(event)
          at = focus(at.el, 1)
        }
      }
    }

    function erase(unit: Unit, el: HTMLElement, back: boolean, event: Event) {
      const fields = shownFields(store.get())
      const typing = typingOf(store.get())
      const typed = typing?.unit === unit ? typing.text.slice(0, -1) : ''
      if (back && typed) hold(fields, unit, typed)
      else if (fields[unit] !== null || typing?.unit === unit)
        edit({ ...fields, [unit]: null }, 'input-change', event)
      else if (back) focus(el, -1)
    }

    function step(unit: Unit, key: string, event: Event) {
      const fields = shownFields(store.get())
      const max = maxOf(unit, fields)
      const current = fields[unit]
      const by =
        (key.startsWith('Page') ? PAGE_STEPS[unit] : 1) *
        (key.endsWith('Up') ? 1 : -1)
      const next =
        key === 'Home'
          ? 1
          : key === 'End'
            ? max
            : current === null
              ? Math.min(fieldsOf(toISODate(new Date()))[unit]!, max)
              : ((((current - 1 + by) % max) + max) % max) + 1
      edit(clampDay({ ...fields, [unit]: next }), 'step-key', event)
    }

    return {
      getValue: () => store.get().value,
      setValue: (
        value: string | null,
        { reason = 'imperative', event }: DateInputChangeOptions = {},
      ) => setValue(value, reason, event),
      clear: ({ reason = 'imperative', event }: DateInputChangeOptions = {}) =>
        setValue(null, reason, event),
      focus: (segment?: string) => {
        const list = inputs()
        const target = segment
          ? list.find(({ unit }) => unit === segment)
          : list[0]
        target?.el.focus()
      },
      internal: {
        inputs,
        finish,
        keydown(event: KeyboardEvent, unit: Unit, el: HTMLElement) {
          const { key } = event
          if (event.altKey || event.ctrlKey || event.metaKey) return
          if (key === 'Enter') return finish(event)
          if (key === 'ArrowLeft' || key === 'ArrowRight') {
            event.preventDefault()
            focus(el, (key === 'ArrowRight') === isRTL(el) ? -1 : 1)
          } else if (/^(Arrow(Up|Down)|Page(Up|Down)|Home|End)$/.test(key)) {
            event.preventDefault()
            if (editable()) step(unit, key, event)
          } else if (key === 'Backspace' || key === 'Delete') {
            event.preventDefault()
            if (editable()) erase(unit, el, key === 'Backspace', event)
          }
        },
        beforeinput(event: InputEvent, unit: Unit, el: HTMLElement) {
          // A keyboard that composes can't be stopped: `typed` reads what it left.
          if (!event.cancelable || event.inputType === 'insertLineBreak') return
          event.preventDefault()
          if (!editable()) return
          if (event.data) type(unit, el, event.data, event)
          else if (event.inputType.startsWith('delete'))
            erase(unit, el, event.inputType.includes('Backward'), event)
        },
        /** What an input holds after a change `beforeinput` could not stop, like a phone keyboard's. */
        typed(unit: Unit, el: HTMLElement, text: string, event: Event) {
          if (!editable()) return
          const shown =
            segmentsOf(store.get()).find(({ key }) => key === unit)?.text ?? ''
          const added = text.startsWith(shown) ? text.slice(shown.length) : text
          if (/\d/.test(added)) type(unit, el, added, event)
          else if (!text)
            edit(
              { ...shownFields(store.get()), [unit]: null },
              'input-change',
              event,
            )
        },
        paste(event: ClipboardEvent) {
          event.preventDefault()
          const text = toLatinDigits(
            event.clipboardData?.getData('text/plain') ?? '',
          ).trim()
          if (!editable() || !text) return
          // An ISO date is Gregorian, a year before 1700 is Jalali.
          const jalali =
            Number.parseInt(text, 10) < 1700 && parseJalaliDate(text)
          setValue(jalali ? toISODate(jalali) : text, 'paste', event)
        },
        reset() {
          const { value, initial } = store.get()
          setValue(options().value === undefined ? initial : value, 'reset')
        },
      },
    }
  },
  slots: (slot) => ({
    root: slot({
      role: 'group',
      state: publicState,
      attrs: (state) => ({
        ...dataAttrs(state),
        'data-empty':
          state.value === null && !isPartial(state) ? '' : undefined,
      }),
      on: {
        // A press beside the parts goes to the nearest one, and keeps focus until then.
        mousedown: (event, { api }) => {
          if (!api.internal.inputs().some(({ el }) => el === event.target))
            event.preventDefault()
        },
        click: (event, { api }) => {
          const list = api.internal.inputs().map(({ el }) => el)
          if (!list.length || list.includes(event.target as HTMLElement)) return
          const distance = (el: HTMLElement) => {
            const { left, right } = el.getBoundingClientRect()
            return Math.max(left - event.clientX, event.clientX - right, 0)
          }
          list
            .reduce((best, el) => (distance(el) < distance(best) ? el : best))
            .focus({ preventScroll: true })
        },
      },
    }),
    segment: slot<{ segment: DateInputSegmentData }, DateInputSegmentData>({
      props: { segment: 'value' },
      role: (_, { props }) =>
        props.segment.editable ? 'spinbutton' : undefined,
      roles: ['spinbutton'],
      focus: (_, { props }) =>
        props.segment.editable
          ? 'native'
          : { none: 'The text between the parts is hidden and never focused.' },
      keys: [
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown',
        'PageUp',
        'PageDown',
        'Home',
        'End',
      ],
      state: (_, { props }) => props.segment,
      attrs: (state, { props: { segment } }) =>
        segment.editable
          ? {
              type: 'text',
              inputmode: 'numeric',
              autocomplete: 'off',
              autocorrect: 'off',
              spellcheck: 'false',
              'aria-label': segment.label,
              'aria-valuenow':
                segment.value === null ? undefined : String(segment.value),
              'aria-valuemin': String(segment.min),
              'aria-valuemax': String(segment.max),
              'aria-invalid': isInvalid(state) ? 'true' : undefined,
              required: state.required ? '' : undefined,
              disabled: state.disabled ? '' : undefined,
              readonly: state.readOnly ? '' : undefined,
              form: state.form,
              'data-type': segment.type,
              'data-empty': segment.empty ? '' : undefined,
              ...dataAttrs(state),
            }
          : {
              'aria-hidden': 'true',
              'data-type': 'literal',
              ...dataAttrs(state),
            },
      on: {
        keydown: (event, { api, el, props }) => {
          if (el && props.segment.editable && !event.isComposing)
            api.internal.keydown(event, props.segment.type as Unit, el)
        },
        paste: (event, { api }) => api.internal.paste(event),
        focusout: (event, { api }) => api.internal.finish(event),
      },
      bind: (el, { api, store, props }) => {
        if (!(el instanceof HTMLInputElement)) return
        const unit = props.segment.type as Unit
        const write = () => {
          const state = store.get()
          const text =
            segmentsOf(state).find(({ key }) => key === unit)?.text ?? ''
          if (el.value !== text) el.value = text
          if (api.internal.inputs()[0]?.el !== el) return
          const { messages } = state
          el.setCustomValidity(
            state.readOnly || !messages
              ? ''
              : isPartial(state)
                ? messages.incomplete
                : isInvalid(state)
                  ? messages.unavailable
                  : '',
          )
        }
        const onBeforeInput = (event: InputEvent) => {
          if (!event.defaultPrevented) api.internal.beforeinput(event, unit, el)
        }
        const onInput = (event: Event) => {
          if ((event as InputEvent).isComposing) return
          api.internal.typed(unit, el, el.value, event)
          write()
        }
        write()
        el.addEventListener('beforeinput', onBeforeInput)
        el.addEventListener('input', onInput)
        el.addEventListener('compositionend', onInput)
        const unsubscribe = store.subscribe(write)
        return () => {
          unsubscribe()
          el.removeEventListener('beforeinput', onBeforeInput)
          el.removeEventListener('input', onInput)
          el.removeEventListener('compositionend', onInput)
        }
      },
    }),
    'hidden-input': slot({
      attrs: (state) => ({
        type: 'hidden',
        name: state.name,
        value: state.value ?? '',
        form: state.form,
        disabled: state.disabled ? '' : undefined,
      }),
      bind: (el, { api }) => {
        const onReset = (event: Event) => {
          // After the browser has emptied the parts, which it does once the event is over.
          if (event.target === (el as HTMLInputElement).form)
            setTimeout(api.internal.reset)
        }
        el.ownerDocument.addEventListener('reset', onReset)
        return () => el.ownerDocument.removeEventListener('reset', onReset)
      },
    }),
  }),
  agent: { actions: ['setValue', 'clear'] },
})

export function JalaliDateInput({
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  unavailable,
  locale,
  disabled,
  readOnly,
  required,
  name,
  form,
  controller,
  messages,
  children,
  ...props
}: JalaliDateInputOptions &
  Omit<
    PartProps<'div', ReturnType<typeof publicState>>,
    'defaultValue' | 'onChange'
  >) {
  const handle = usePrimitive(jalaliDateInput, {
    value,
    defaultValue,
    onValueChange,
    min,
    max,
    unavailable,
    locale,
    disabled,
    readOnly,
    required,
    name,
    form,
    controller,
    messages,
  })
  return usePart(
    handle,
    'root',
    {},
    {
      ...props,
      children: (state) => (
        <>
          {typeof children === 'function' ? children(state) : children}
          <HiddenInput />
        </>
      ),
    },
    'div',
  )
}

function HiddenInput() {
  return usePart(jalaliDateInput, 'hidden-input', {}, {}, 'input')
}

export function JalaliDateInputSegment({
  segment,
  children,
  ...props
}: Omit<PartProps<'input'>, 'children'> & {
  segment: DateInputSegmentData
  children?: React.ReactNode
}) {
  return usePart(
    jalaliDateInput,
    'segment',
    { segment, id: segment.key },
    segment.editable ? props : { ...props, children: children ?? segment.text },
    segment.editable ? 'input' : ('span' as 'input'),
  )
}
