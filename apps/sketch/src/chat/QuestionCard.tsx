// Portions derived from vercel-labs/fx0 (Apache-2.0), modified for sketch.
import type { Answers } from '../../shared/protocol.ts'
import type { ChatEntry } from './chat-state'

import * as m from 'motion/react-m'
import { useEffect, useEffectEvent, useId, useRef, useState } from 'react'

import { formatNumber } from '@/lib/intl'
import { Button } from '@bonyad/ui/button'
import { Dot } from '@/components/Dot/Dot'
import { Icon } from '@/components/Icon/Icon'
import { Item } from '@bonyad/ui/item'
import { Kbd } from '@bonyad/ui/kbd'
import { FADE, useTransitionFor } from '@/lib/motion'
import { Spinner } from '@bonyad/ui/spinner'
import { DIR, tx } from '@/lib/i18n'

type QuestionDraft = {
  selected: Record<string, string[]>
  other: Record<string, string>
  skipped: Record<string, boolean>
}

const unansweredCopy = tx(
  'به این پرسش پاسخ دهید یا آن را رد کنید.',
  'Answer this question or skip it.',
)
const rowClass =
  'min-h-10 flex-nowrap gap-3 rounded-(--radius-md) px-2 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring'

function Indicator({ multi, on }: { multi: boolean; on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-4 shrink-0 items-center justify-center"
    >
      {multi ? (
        <span
          className={`flex size-4 items-center justify-center rounded-[4px] border ${on ? 'border-(--primary) bg-(--primary) text-(--primary-foreground)' : 'border-input'}`}
        >
          {on && <Icon name="check" size={12} />}
        </span>
      ) : (
        on && <Icon name="check" size={16} />
      )}
    </span>
  )
}

export function QuestionCard({
  entry,
  onAnswer,
}: {
  entry: Extract<ChatEntry, { type: 'question' }>
  onAnswer(qid: string, answers: Answers): Promise<void> | void
}) {
  const groupId = useId()
  const field = useRef<HTMLFieldSetElement>(null)
  const card = useRef<HTMLElement>(null)
  const otherInput = useRef<HTMLInputElement>(null)
  const primary = useRef<HTMLButtonElement>(null)
  const busy = useRef(false)
  const fade = useTransitionFor(FADE.in)
  const [step, setStep] = useState(0)
  // The first question appears as is; the ones after it fade in.
  const [shownStep, setShownStep] = useState(step)
  const [stepChanged, setStepChanged] = useState(false)
  if (shownStep !== step) {
    setShownStep(step)
    setStepChanged(true)
  }
  const [selected, setSelected] = useState<QuestionDraft['selected']>({})
  const [other, setOther] = useState<QuestionDraft['other']>({})
  const [skipped, setSkipped] = useState<QuestionDraft['skipped']>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const questions = entry.questions
  const count = questions.length
  const question = questions[step]!
  const key = question.question
  const last = step === count - 1
  const legendId = `${groupId}-${step}`
  const answered = (name: string) =>
    !!selected[name]?.length || !!other[name]?.trim()
  const text = other[key] ?? ''
  const choices = selected[key] ?? []
  const canContinue = !submitting && answered(key)
  const canSubmit =
    !submitting &&
    questions.every(({ question: name }) => skipped[name] || answered(name))
  const detail = [
    question.multi
      ? tx(
          'چند گزینه را می‌توانید انتخاب کنید.',
          'You can pick several options.',
        )
      : '',
    question.default &&
    !question.options.some(({ label }) => label === question.default)
      ? `${tx('پیش‌فرض:', 'Default:')} ${question.default}`
      : '',
  ].filter(Boolean)

  useEffect(() => {
    field.current?.focus({ preventScroll: true })
  }, [step])

  async function submit(skips: Record<string, boolean>) {
    if (busy.current) return
    const missing = questions.findIndex(
      ({ question: name }) => !skips[name] && !answered(name),
    )
    if (missing !== -1) {
      setStep(missing)
      setSubmitError(unansweredCopy)
      field.current?.focus({ preventScroll: true })
      return
    }
    busy.current = true
    setSubmitting(true)
    setSubmitError('')
    try {
      const answers: Answers = {}
      for (const { question, multi } of questions) {
        if (skips[question]) continue
        const choices = selected[question] ?? []
        const text = other[question]?.trim()
        answers[question] = multi
          ? [...choices, ...(text ? [text] : [])]
          : text || choices[0]!
      }
      await onAnswer(entry.qid, answers)
    } catch (error) {
      busy.current = false
      setSubmitting(false)
      setSubmitError(
        `${(error as Error).message} ${tx('انتخاب‌ها را بررسی و دوباره تلاش کنید.', 'Check your choices and try again.')}`,
      )
    }
  }

  function pick(label: string) {
    setSelected((current) => ({
      ...current,
      [key]: question.multi
        ? (current[key] ?? []).includes(label)
          ? current[key]!.filter((value) => value !== label)
          : [...(current[key] ?? []), label]
        : [label],
    }))
    if (!question.multi) setOther((current) => ({ ...current, [key]: '' }))
    setSkipped((current) => ({ ...current, [key]: false }))
    setSubmitError('')
  }

  function skip() {
    const next = { ...skipped, [key]: true }
    setSkipped(next)
    setSubmitError('')
    if (last) void submit(next)
    else setStep(step + 1)
  }

  // Keyboard use of the whole card (Enter, Escape, arrows between rows, digits to pick), on the
  // section so it reaches every control inside it.
  const onCardKey = useEffectEvent((event: KeyboardEvent) => {
    const target = event.target as HTMLElement
    const digit = /^[1-9]$/.test(event.key)
      ? Number(event.key)
      : '۰۱۲۳۴۵۶۷۸۹'.indexOf(event.key)
    const isDigit = digit >= 1 && digit <= 9
    if (
      submitting ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.isComposing ||
      (event.shiftKey && !isDigit && event.key !== 'Enter')
    )
      return
    const typing = target.matches('input[type=text]')
    if (event.key === 'Enter') {
      if (target.closest('button')) return
      event.preventDefault()
      primary.current?.click()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      if (typing) field.current?.focus({ preventScroll: true })
      else skip()
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const rows = [
        ...(field.current?.querySelectorAll<HTMLInputElement>(
          '[data-row] input',
        ) ?? []),
      ]
      if (!rows.length) return
      event.preventDefault()
      const from = rows.indexOf(target as HTMLInputElement)
      const delta = event.key === 'ArrowDown' ? 1 : -1
      const to =
        from < 0
          ? delta > 0
            ? 0
            : rows.length - 1
          : (from + delta + rows.length) % rows.length
      rows[to]!.focus()
    } else if (isDigit && !typing) {
      const option = question.options[digit - 1]
      if (option) {
        event.preventDefault()
        pick(option.label)
      } else if (digit === question.options.length + 1) {
        event.preventDefault()
        otherInput.current?.focus()
      }
    }
  })
  useEffect(() => {
    const element = card.current
    element?.addEventListener('keydown', onCardKey)
    return () => element?.removeEventListener('keydown', onCardKey)
  }, [])

  return (
    <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={fade}>
      <section
        ref={card}
        dir={DIR}
        data-testid="question-card"
        className="rounded-xl border border-border bg-card p-2 text-foreground shadow-sm"
        aria-labelledby={legendId}
        aria-busy={submitting}
      >
        <div className="flex h-8 items-center justify-between gap-2 px-2">
          <p className="text-xs text-muted-foreground">
            {count > 1
              ? tx(
                  `پرسش ${formatNumber(step + 1)} از ${formatNumber(count)}`,
                  `Question ${formatNumber(step + 1)} of ${formatNumber(count)}`,
                )
              : tx('پرسش', 'Question')}
            {skipped[key] && (
              <>
                <Dot />
                {tx('رد شد', 'Skipped')}
              </>
            )}
          </p>
          {count > 1 && (
            <Button
              variant="ghost"
              size="sm"
              disabled={submitting}
              className="h-7 px-2 text-xs text-muted-foreground"
              onClick={() =>
                void submit(
                  Object.fromEntries(
                    questions.map(({ question: name }) => [name, true]),
                  ),
                )
              }
            >
              {tx('رد کردن همه', 'Skip all')}
            </Button>
          )}
        </div>
        <m.div
          key={step}
          initial={stepChanged ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={fade}
        >
          <fieldset
            ref={field}
            tabIndex={-1}
            disabled={submitting}
            className="min-w-0 rounded-lg outline-none"
          >
            <legend
              id={legendId}
              className="px-2 pt-1 text-sm leading-[22px] font-semibold [text-wrap:pretty]"
            >
              {key}
            </legend>
            {detail.length > 0 && (
              <div className="px-2 text-xs text-muted-foreground">
                {detail.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            )}
            <div role="presentation" className="mt-3 flex flex-col gap-0.5">
              {question.options.map((option, index) => {
                const on = choices.includes(option.label)
                return (
                  <Item
                    key={option.label}
                    render={
                      <label
                        htmlFor={`${groupId}-${step}-${index}`}
                        aria-label={option.label}
                      />
                    }
                    data-row=""
                    className={`${rowClass} ${submitting ? 'cursor-default opacity-60' : 'cursor-pointer hover:bg-muted'} ${on ? 'bg-accent' : ''}`}
                  >
                    <input
                      id={`${groupId}-${step}-${index}`}
                      type={question.multi ? 'checkbox' : 'radio'}
                      name={`${groupId}-${step}`}
                      value={option.label}
                      aria-label={option.label}
                      checked={on}
                      onChange={() => pick(option.label)}
                      className="sr-only"
                    />
                    <Kbd
                      aria-hidden="true"
                      className="w-5 shrink-0 justify-center border border-border bg-background font-normal text-muted-foreground"
                    >
                      {formatNumber(index + 1)}
                    </Kbd>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="flex items-baseline">
                        <span className="text-sm font-medium text-foreground">
                          {option.label}
                        </span>
                        {option.label === question.default && (
                          <span className="ms-2 text-xs text-muted-foreground">
                            {tx('پیش‌فرض', 'Default')}
                          </span>
                        )}
                      </span>
                      {option.description && (
                        <span className="text-sm leading-5 text-muted-foreground">
                          {option.description}
                        </span>
                      )}
                    </span>
                    <Indicator multi={!!question.multi} on={on} />
                  </Item>
                )
              })}
              <Item
                render={
                  <label
                    htmlFor={`${groupId}-other`}
                    aria-label={tx('سایر', 'Other')}
                  />
                }
                data-row=""
                className={`${rowClass.replace('has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring', '')} cursor-text focus-within:bg-muted ${text.trim() ? 'bg-accent' : 'hover:bg-muted'}`}
              >
                {question.options.length < 9 ? (
                  <Kbd
                    aria-hidden="true"
                    className="w-5 shrink-0 justify-center border border-border bg-background font-normal text-muted-foreground"
                  >
                    {formatNumber(question.options.length + 1)}
                  </Kbd>
                ) : (
                  <span className="w-5 shrink-0" />
                )}
                <input
                  ref={otherInput}
                  id={`${groupId}-other`}
                  type="text"
                  aria-label={tx('سایر', 'Other')}
                  placeholder={tx('سایر…', 'Other…')}
                  value={text}
                  onChange={(event) => {
                    setOther((current) => ({
                      ...current,
                      [key]: event.target.value,
                    }))
                    if (!question.multi)
                      setSelected((current) => ({ ...current, [key]: [] }))
                    setSkipped((current) => ({ ...current, [key]: false }))
                    setSubmitError('')
                  }}
                  className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/70"
                />
                <Indicator multi={!!question.multi} on={!!text.trim()} />
              </Item>
            </div>
          </fieldset>
        </m.div>
        {submitError && (
          <p role="alert" className="px-2 pt-2 text-xs text-destructive">
            {submitError}
          </p>
        )}
        <div className="mt-2 flex h-9 items-center gap-2 border-t border-border px-1 pt-2">
          {step > 0 && (
            <Button
              variant="ghost"
              size="sm"
              disabled={submitting}
              onClick={() => setStep(step - 1)}
            >
              {tx('قبلی', 'Previous')}
            </Button>
          )}
          <span className="flex-1" />
          <Button
            variant="ghost"
            size="sm"
            disabled={submitting}
            className="text-muted-foreground"
            onClick={skip}
          >
            {tx('رد کردن', 'Skip')}
          </Button>
          <Button
            ref={primary}
            variant="default"
            size="sm"
            disabled={last ? !canSubmit : !canContinue}
            onClick={() => (last ? void submit(skipped) : setStep(step + 1))}
          >
            {submitting && <Spinner />}
            {submitting
              ? tx('در حال ارسال…', 'Sending…')
              : last
                ? tx('ارسال پاسخ', 'Send answer')
                : tx('ادامه', 'Continue')}
          </Button>
        </div>
      </section>
    </m.div>
  )
}

export function QuestionSummary({
  entry,
}: {
  entry: Extract<ChatEntry, { type: 'question' }>
}) {
  const answered = entry.answers !== undefined
  return (
    <section
      dir={DIR}
      data-testid="question-card"
      aria-label={tx('پرسش‌ها', 'Questions')}
      className="my-3 text-sm"
    >
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Icon name={answered ? 'check' : 'info'} size={14} />
        {answered
          ? tx('پاسخ ثبت شد', 'Answer sent')
          : entry.cancelled
            ? tx('لغو شد', 'Cancelled')
            : tx('بی‌پاسخ ماند', 'Left unanswered')}
      </p>
      {answered && (
        <ul className="mt-1.5 space-y-1 ps-[22px]">
          {entry.questions.map(({ question }) => {
            const answer = entry.answers![question]
            return (
              <li key={question} className="leading-5">
                <span className="text-muted-foreground">{question}</span>{' '}
                {answer === undefined ? (
                  <span className="text-muted-foreground">
                    {tx('رد شد', 'Skipped')}
                  </span>
                ) : (
                  <bdi className="font-medium text-foreground">
                    {Array.isArray(answer)
                      ? answer.join(tx('، ', ', '))
                      : answer}
                  </bdi>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
