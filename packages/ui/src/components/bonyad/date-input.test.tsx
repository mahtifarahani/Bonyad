import { type ReactNode, useEffect, useRef } from 'react'
import { createAgent } from '@ui-sdk/react/agent'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '@/components/bonyad/locale'
import { Field, FieldLabel } from '@/components/ui/field'
import { renderPersian } from '@/test/persian'

import { createDateInputController, DateInput } from './date-input'

type OnChange = (value: string | null) => void

const renderIn = (locale: string, node: ReactNode) =>
  render(<LocaleProvider locale={locale}>{node}</LocaleProvider>)
const part = (name: string) =>
  screen.getByRole<HTMLInputElement>('spinbutton', { name })
/** What a person reads: the parts and the text between them. */
const shown = () => screen.getByRole('group').textContent
const values = (onChange: ReturnType<typeof vi.fn<OnChange>>) =>
  onChange.mock.calls.map(([value]) => value)

it('has its ref ready for the first effect of the parent', () => {
  const seen: (string | undefined)[] = []
  function Page() {
    const ref = useRef<HTMLDivElement>(null)
    useEffect(() => {
      seen.push(ref.current?.tagName)
    }, [])
    return <DateInput ref={ref} aria-label="تاریخ" />
  }
  renderPersian(<Page />)
  expect(seen[0]).toBe('DIV')
})

describe('DateInput in the Jalali calendar', () => {
  it('shows an ISO date in Persian digits, year first', () => {
    renderPersian(<DateInput aria-label="تاریخ" defaultValue="2026-12-27" />)
    expect(shown()).toBe('۱۴۰۵/۱۰/۰۶')
    expect(screen.getAllByRole('spinbutton').map((el) => el.ariaLabel)).toEqual(
      ['سال', 'ماه', 'روز'],
    )
    expect(part('ماه').getAttribute('aria-valuetext')).toBe('۱۰')
    // On a right-to-left page too, a Persian date starts with its year at the left.
    expect(part('سال').closest('[dir]')?.getAttribute('dir')).toBe('ltr')
  })

  it.each([
    ['Persian', '۱۴۰۵۱۰۰۶'],
    ['Arabic', '١٤٠٥١٠٠٦'],
    ['Latin', '14051006'],
    ['with separators', '۱۴۰۵/۱۰/۶/'],
  ])('reads typed digits: %s', async (_, text) => {
    const onValueChange = vi.fn<OnChange>()
    renderPersian(
      <DateInput aria-label="تاریخ" onValueChange={onValueChange} />,
    )
    await userEvent.click(part('سال'))
    await userEvent.keyboard(text)
    await userEvent.tab()
    expect(shown()).toBe('۱۴۰۵/۱۰/۰۶')
    // Once, when the date is whole.
    expect(values(onValueChange)).toEqual(['2026-12-27'])
  })

  it('knows the month lengths and leap years', async () => {
    // 1403 is a leap year, 1404 and 1405 are not.
    renderPersian(<DateInput aria-label="تاریخ" defaultValue="2025-03-20" />)
    expect(shown()).toBe('۱۴۰۳/۱۲/۳۰')
    expect(part('روز').getAttribute('aria-valuemax')).toBe('30')
    await userEvent.click(part('سال'))
    await userEvent.keyboard('{ArrowUp}')
    expect(shown()).toBe('۱۴۰۴/۱۲/۲۹')
    expect(part('روز').getAttribute('aria-valuemax')).toBe('29')

    // Ordibehesht has 31 days, Mehr 30.
    await userEvent.click(part('ماه'))
    await userEvent.keyboard('02')
    await userEvent.keyboard('31')
    expect(shown()).toBe('۱۴۰۴/۰۲/۳۱')
    await userEvent.click(part('ماه'))
    await userEvent.keyboard('07')
    expect(shown()).toBe('۱۴۰۴/۰۷/۳۰')
  })

  it('keeps 30 Esfand while the year is typed, then settles it', async () => {
    const onValueChange = vi.fn<OnChange>()
    renderPersian(
      <DateInput aria-label="تاریخ" onValueChange={onValueChange} />,
    )
    await userEvent.click(part('ماه'))
    await userEvent.keyboard('1230')
    expect(shown()).toBe('––––/۱۲/۳۰')
    await userEvent.click(part('سال'))
    await userEvent.keyboard('1408')
    expect(values(onValueChange)).toEqual(['2030-03-20'])
    await userEvent.click(part('سال'))
    await userEvent.keyboard('1405')
    expect(shown()).toBe('۱۴۰۵/۱۲/۲۹')
    expect(values(onValueChange).at(-1)).toBe('2027-03-20')
  })

  it('starts a part again on a digit that does not fit', async () => {
    renderPersian(<DateInput aria-label="تاریخ" />)
    await userEvent.click(part('ماه'))
    // No month starts with 4, so it moves on; 45 is no day, so 5 starts again.
    await userEvent.keyboard('4')
    expect(document.activeElement).toBe(part('روز'))
    await userEvent.keyboard('9')
    expect(shown()).toBe('––––/۰۴/۰۹')
  })

  it('steps with the arrows and erases with Backspace', async () => {
    const onValueChange = vi.fn<OnChange>()
    renderPersian(
      <DateInput
        aria-label="تاریخ"
        defaultValue="2026-12-27"
        onValueChange={onValueChange}
      />,
    )
    await userEvent.click(part('روز'))
    await userEvent.keyboard('{End}{ArrowUp}')
    expect(shown()).toBe('۱۴۰۵/۱۰/۰۱')
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(document.activeElement).toBe(part('سال'))
    await userEvent.keyboard('{ArrowRight}{PageDown}')
    expect(shown()).toBe('۱۴۰۵/۰۷/۰۱')

    onValueChange.mockClear()
    await userEvent.keyboard('{Backspace}')
    expect(shown()).toBe('۱۴۰۵/––/۰۱')
    expect(part('ماه').getAttribute('aria-valuetext')).toBe('خالی')
    expect(values(onValueChange)).toEqual([null])
    await userEvent.keyboard('{Backspace}')
    expect(document.activeElement).toBe(part('سال'))
  })

  it('takes a pasted date, Jalali or ISO, and ignores one that is not real', () => {
    const onValueChange = vi.fn<OnChange>()
    renderPersian(
      <DateInput aria-label="تاریخ" onValueChange={onValueChange} />,
    )
    const paste = (text: string) =>
      fireEvent.paste(part('سال'), { clipboardData: { getData: () => text } })
    paste('۱۴۰۵/۱۰/۶')
    expect(shown()).toBe('۱۴۰۵/۱۰/۰۶')
    paste('2026-12-28')
    expect(shown()).toBe('۱۴۰۵/۱۰/۰۷')
    paste('۱۴۰۵/۱۲/۳۰')
    paste('2026-13-45')
    expect(shown()).toBe('۱۴۰۵/۱۰/۰۷')
    expect(values(onValueChange)).toEqual(['2026-12-27', '2026-12-28'])
  })

  it('marks a date outside min and max, and an unavailable one', () => {
    const { rerender } = renderPersian(
      <DateInput
        aria-label="تاریخ"
        min="2026-12-27"
        max="2026-12-30"
        value="2026-12-26"
      />,
    )
    const invalid = () => part('سال').getAttribute('aria-invalid') === 'true'
    expect(invalid()).toBe(true)
    expect(part('سال').validationMessage).toBe('این تاریخ قابل انتخاب نیست')
    rerender(
      <DateInput aria-label="تاریخ" min="2026-12-27" value="2026-12-27" />,
    )
    expect(invalid()).toBe(false)
    expect(part('سال').validationMessage).toBe('')
    // 2027-01-01 is a Friday.
    rerender(
      <DateInput
        aria-label="تاریخ"
        unavailable={{ weekday: [5] }}
        value="2027-01-01"
      />,
    )
    expect(invalid()).toBe(true)
  })

  it('stays what the app says when controlled, and keeps a half-typed date', async () => {
    const { rerender } = renderPersian(
      <DateInput aria-label="تاریخ" value="2026-12-27" />,
    )
    await userEvent.click(part('روز'))
    await userEvent.keyboard('{ArrowUp}')
    expect(shown()).toBe('۱۴۰۵/۱۰/۰۶')
    rerender(<DateInput aria-label="تاریخ" value={null} />)
    expect(shown()).toBe('––––/––/––')
    await userEvent.click(part('سال'))
    await userEvent.keyboard('1405')
    rerender(<DateInput aria-label="تاریخ" value={null} />)
    expect(shown()).toBe('۱۴۰۵/––/––')
    rerender(<DateInput aria-label="تاریخ" value="not a date" />)
    expect(shown()).toBe('۱۴۰۵/––/––')
  })

  it('does not change when disabled or read-only', async () => {
    const onValueChange = vi.fn<OnChange>()
    const { rerender } = renderPersian(
      <DateInput
        aria-label="تاریخ"
        readOnly
        defaultValue="2026-12-27"
        onValueChange={onValueChange}
      />,
    )
    await userEvent.click(part('روز'))
    await userEvent.keyboard('{ArrowUp}{Backspace}7')
    expect(shown()).toBe('۱۴۰۵/۱۰/۰۶')
    expect(onValueChange).not.toHaveBeenCalled()
    rerender(<DateInput aria-label="تاریخ" disabled />)
    expect(part('سال').disabled).toBe(true)
  })

  it('submits the ISO date, stops a half-typed one, and resets', async () => {
    const { container } = renderPersian(
      <form>
        <DateInput
          aria-label="تاریخ"
          name="date"
          required
          defaultValue="2026-12-27"
        />
      </form>,
    )
    const form = container.querySelector('form')!
    const date = () => new FormData(form).get('date')
    expect(date()).toBe('2026-12-27')
    await userEvent.click(part('روز'))
    await userEvent.keyboard('{Delete}')
    expect(date()).toBe('')
    expect(form.checkValidity()).toBe(false)
    expect(part('سال').validationMessage).toBe('تاریخ را کامل وارد کنید')
    act(() => form.reset())
    await waitFor(() => expect(shown()).toBe('۱۴۰۵/۱۰/۰۶'))
    expect(form.checkValidity()).toBe(true)
  })
})

describe('DateInput in the Gregorian calendar', () => {
  it.each([
    ['en-US', '12/27/2026', '12272026', 'ltr'],
    ['de-DE', '27.12.2026', '27122026', 'ltr'],
    ['ar-EG', '٢٧/١٢/٢٠٢٦', '٢٧١٢٢٠٢٦', 'rtl'],
    ['fa-IR-u-ca-gregory', '۲۰۲۶/۱۲/۲۷', '۲۰۲۶۱۲۲۷', 'ltr'],
  ])('%s', async (locale, text, typed, dir) => {
    const onValueChange = vi.fn<OnChange>()
    renderIn(
      locale,
      <DateInput aria-label="Date" onValueChange={onValueChange} />,
    )
    const [first] = screen.getAllByRole('spinbutton')
    await userEvent.click(first)
    await userEvent.keyboard(typed)
    expect(shown()).toBe(text)
    expect(onValueChange.mock.lastCall?.[0]).toBe('2026-12-27')
    expect(first.closest('[dir]')?.getAttribute('dir')).toBe(dir)
  })
})

describe.each([
  ['fa-IR', '2026-12-27', 'سال'],
  ['en-US', '2026-12-27', 'month'],
])('DateInput in %s', (locale, date, firstPart) => {
  it('is named and focused by its field label, and blurs once', async () => {
    const onBlur = vi.fn<() => void>()
    renderIn(
      locale,
      <>
        <Field>
          <FieldLabel htmlFor="due">Due date</FieldLabel>
          <DateInput id="due" aria-invalid onBlur={onBlur} />
        </Field>
        <button type="button">Next</button>
      </>,
    )
    expect(screen.getByRole('group', { name: 'Due date' })).toBeTruthy()
    await userEvent.click(screen.getByText('Due date'))
    expect(document.activeElement).toBe(part(firstPart))
    expect(part(firstPart).getAttribute('aria-invalid')).toBe('true')
    await userEvent.tab()
    expect(onBlur).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button'))
    expect(onBlur).toHaveBeenCalledOnce()
  })

  it('is seen and filled by the agent bridge', async () => {
    const agent = createAgent()
    const onValueChange = vi.fn<OnChange>()
    renderIn(
      locale,
      <Field>
        <FieldLabel htmlFor="due">Due date</FieldLabel>
        <DateInput id="due" onValueChange={onValueChange} />
      </Field>,
    )
    const read = () =>
      agent.snapshot().filter(({ label }) => label === 'Due date')
    expect(read()).toEqual([
      expect.objectContaining({
        component: 'date-input',
        value: null,
        actions: expect.arrayContaining(['setValue', 'clear']),
      }),
    ])
    await act(async () => {
      await agent.act({
        steps: [{ ref: 'Due date', action: 'setValue', args: [date] }],
      })
    })
    expect(read()[0].value).toBe(date)
    expect(onValueChange.mock.lastCall?.[0]).toBe(date)
  })

  it('is driven by a controller', () => {
    const controller = createDateInputController()
    renderIn(locale, <DateInput aria-label="Date" controller={controller} />)
    act(() => {
      expect(controller.setValue('2026-13-45')).toBe(false)
      expect(controller.setValue(date)).toBe(true)
    })
    expect(controller.getValue()).toBe(date)
    act(() => {
      controller.clear()
      controller.focus('day')
    })
    expect(controller.getValue()).toBe(null)
    expect(document.activeElement?.getAttribute('data-type')).toBe('day')
  })
})
