'use client'

import type { DateInputSegmentData } from '@ui-sdk/react/date-input'
import {
  type ComponentType,
  type FocusEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react'
import { cn } from 'tailwind-variants'

import { useLocale } from '@/components/bonyad/locale'
import { useLabelId, useRoot } from '@/components/bonyad/shared/use-label-id'
import { localeDirection, toLatinDigits } from '@/lib/locale'
import { useUiStrings } from '@/lib/ui-strings'

/**
 * What `DateInput` and `TimeInput` share: the box, the parts in the locale's digits, typing in any
 * digits, and the name of the group. The keyboard and the value are the primitive's.
 */

/** `Input`'s box around the parts; it takes the focus ring and the error of the part inside. */
const BOX =
  'flex h-10 w-full min-w-0 cursor-text items-center rounded-md border border-input bg-(--field-surface) px-3 py-1 text-base shadow-xs transition-[color,background-color,border-color,box-shadow] outline-none hover:border-(--input-hover) has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/20 has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50 has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 md:text-sm dark:has-aria-invalid:border-destructive/50 dark:has-aria-invalid:ring-destructive/40'

type RootProps = {
  id?: string
  className?: string
  locale?: string
  ref?: Ref<HTMLDivElement>
  onBlur?: (event: FocusEvent<HTMLDivElement>) => void
  disabled?: boolean
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling'
}

/** What `DateInput` and `TimeInput` add to the primitive's own options. */
export type ProblemProps = {
  /**
   * What is wrong with what is typed, in the page's language: some parts are still empty, or the
   * value is outside `min` and `max`. `null` when all is well. The value is `null` for an empty input
   * and for a half-typed one, and only this (or the browser's own validation, without `noValidate`)
   * tells them apart: don't save while there is a problem.
   */
  onProblemChange?: (problem: string | null) => void
}

type SegmentProps = {
  segment: DateInputSegmentData
  id?: string
  className?: string
  children?: ReactNode
  'aria-valuetext'?: string
  'aria-invalid'?: RootProps['aria-invalid']
}

/**
 * The props of the primitive's root. `id` and `aria-invalid` go to the parts, as they do in `Field`
 * for any input; `onBlur` waits until focus leaves the whole input.
 */
export function useSegmentedInput(
  {
    id,
    className,
    locale: localeProp,
    ref,
    onBlur,
    disabled,
    'aria-label': label,
    'aria-labelledby': labelledby,
    'aria-invalid': invalid,
    readOnly,
    onProblemChange,
  }: RootProps & ProblemProps & { readOnly?: boolean },
  Segment: ComponentType<SegmentProps>,
  messages: { incomplete: string; unavailable: string },
) {
  const { locale: appLocale } = useLocale()
  const locale = localeProp ?? appLocale
  const [root, rootRef] = useRoot(ref)
  const labelId = useLabelId(root, id)
  useLatinTyping(root)

  return {
    ref: rootRef,
    locale,
    'aria-label': label,
    'aria-labelledby': labelledby ?? (label ? undefined : labelId),
    disabled,
    // The parts are disabled inputs; this says it of the text drawn over them.
    'aria-disabled': disabled || undefined,
    className: cn(BOX, className),
    onBlur: (event: FocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget)) onBlur?.(event)
    },
    children: ({
      value,
      segments,
      invalid: isUnavailable,
    }: {
      value: string | null
      segments: DateInputSegmentData[]
      invalid: boolean
    }) => {
      const isHalfTyped =
        value === null &&
        segments.some(({ editable, empty }) => editable && !empty)
      const problem = readOnly
        ? null
        : isHalfTyped
          ? messages.incomplete
          : isUnavailable
            ? messages.unavailable
            : null
      return (
        <>
          <Segments
            id={id}
            invalid={invalid}
            locale={locale}
            segments={segments}
            Segment={Segment}
          />
          <Problem root={root} problem={problem} onChange={onProblemChange} />
        </>
      )
    },
  }
}

/**
 * Reports a problem when it starts, changes or ends, and puts it in the browser's own message: UI SDK
 * stops the submit of a form without `noValidate`, but its words are English.
 */
function Problem({
  root,
  problem,
  onChange,
}: {
  root: HTMLElement | null
  problem: string | null
  onChange: ProblemProps['onProblemChange']
}) {
  const latest = useRef(onChange)
  useEffect(() => {
    latest.current = onChange
  })
  useEffect(() => latest.current?.(problem), [problem])
  useEffect(() => {
    if (!root || !problem) return
    let told: HTMLInputElement | null = null
    // The browser reads the message after this event.
    const translate = ({ target }: Event) => {
      if (!(target instanceof HTMLInputElement) || !target.validity.customError)
        return
      target.setCustomValidity(problem)
      told = target
    }
    root.addEventListener('invalid', translate, true)
    return () => {
      root.removeEventListener('invalid', translate, true)
      // UI SDK clears only its own words.
      if (told?.validationMessage === problem) told.setCustomValidity('')
    }
  }, [root, problem])
  return null
}

/** The primitives read Latin digits only: digits of any script are turned into them on the way in. */
function useLatinTyping(root: HTMLElement | null) {
  useLayoutEffect(() => {
    if (!root) return
    const isForeign = (text: string | null | undefined): text is string =>
      !!text && toLatinDigits(text) !== text
    const replace = (event: Event, next: Event) => {
      event.preventDefault()
      event.stopImmediatePropagation()
      event.target?.dispatchEvent(next)
    }
    const onBeforeInput = (event: InputEvent) => {
      if (event.cancelable && isForeign(event.data))
        replace(
          event,
          new InputEvent('beforeinput', {
            bubbles: true,
            cancelable: true,
            composed: true,
            inputType: event.inputType,
            data: toLatinDigits(event.data),
          }),
        )
    }
    // A phone keyboard that composes writes into the input before anyone hears of it.
    const onInput = (event: Event) => {
      const input = event.target
      if (
        input instanceof HTMLInputElement &&
        !(event as InputEvent).isComposing &&
        isForeign(input.value)
      )
        input.value = toLatinDigits(input.value)
    }
    const onPaste = (event: ClipboardEvent) => {
      const text = event.clipboardData?.getData('text/plain')
      if (!isForeign(text)) return
      const paste = new (globalThis.ClipboardEvent ?? Event)('paste', {
        bubbles: true,
        cancelable: true,
      })
      Object.defineProperty(paste, 'clipboardData', {
        value: { getData: () => toLatinDigits(text) },
      })
      replace(event, paste)
    }
    const options = { capture: true }
    root.addEventListener('beforeinput', onBeforeInput, options)
    root.addEventListener('input', onInput, options)
    root.addEventListener('compositionend', onInput, options)
    root.addEventListener('paste', onPaste, options)
    return () => {
      root.removeEventListener('beforeinput', onBeforeInput, options)
      root.removeEventListener('input', onInput, options)
      root.removeEventListener('compositionend', onInput, options)
      root.removeEventListener('paste', onPaste, options)
    }
  }, [root])
}

/**
 * The direction the locale writes a numeric date in: Arabic marks its slashes right-to-left
 * (٢٧/١٢/٢٠٢٦ starts at the right), Persian and Hebrew don't (۱۴۰۵/۱۰/۰۶ starts at the left, on a
 * right-to-left page too). A time always starts at the left.
 */
const numbersDirection = (locale: string, segments: DateInputSegmentData[]) =>
  segments.some(({ type }) => type === 'year') &&
  new Intl.DateTimeFormat(locale).format().includes('\u200f')
    ? 'rtl'
    : 'ltr'

function Segments({
  id,
  invalid,
  locale,
  segments,
  Segment,
}: {
  id: string | undefined
  invalid: RootProps['aria-invalid']
  locale: string
  segments: DateInputSegmentData[]
  Segment: ComponentType<SegmentProps>
}) {
  const strings = useUiStrings()
  const digits = new Intl.NumberFormat(locale, { useGrouping: false })
  const show = (text: string) =>
    text.replace(/\d/g, (digit) => digits.format(Number(digit)))
  const first = segments.find(({ editable }) => editable)

  const part = (segment: DateInputSegmentData) =>
    segment.editable ? (
      // The input keeps Latin digits for the primitive and is transparent; the text over it is the
      // locale's, and says which part has focus.
      <span key={segment.key} className="relative inline-flex shrink-0">
        <Segment
          segment={segment}
          id={segment === first ? id : undefined}
          aria-valuetext={segment.empty ? strings.Empty : show(segment.text)}
          aria-invalid={invalid}
          className="peer absolute inset-0 w-full cursor-text opacity-0"
        />
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none rounded-sm px-0.5 tabular-nums peer-focus:bg-primary/15',
            segment.empty && 'text-muted-foreground',
          )}
        >
          {show(segment.text) || (segment.type === 'year' ? '––––' : '––')}
        </span>
      </span>
    ) : (
      <Segment
        key={segment.key}
        segment={segment}
        className="whitespace-pre text-muted-foreground"
      />
    )

  // AM/PM reads in the language's direction, apart from the numbers beside it.
  const period = segments.findIndex(({ type }) => type === 'dayPeriod')
  const numbers =
    period === -1
      ? segments
      : segments.filter((_, index) =>
          period === 0 ? index > 1 : index < period - 1,
        )
  const run = (
    <span
      dir={numbersDirection(locale, segments)}
      className="inline-flex items-center"
    >
      {numbers.map(part)}
    </span>
  )
  if (period === -1) return run
  const rest = segments.filter((segment) => !numbers.includes(segment))
  return (
    <span dir={localeDirection(locale)} className="inline-flex items-center">
      {period === 0 && rest.map(part)}
      {run}
      {period !== 0 && rest.map(part)}
    </span>
  )
}
