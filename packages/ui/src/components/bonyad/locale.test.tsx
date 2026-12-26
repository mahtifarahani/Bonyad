import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { DirectionProvider } from '@/components/bonyad/direction'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp'

import { DatePicker } from './date-picker'
import { DateRangePicker } from './date-range-picker'
import { LocaleProvider, useLocale } from './locale'
import { MoneyInput } from './money-input'
import { NumberInput } from './number-input'

document.elementFromPoint ??= () => null

const GERMAN = {
  'Go to next month': 'Nächster Monat',
  'Pick a date': 'Datum wählen',
}
const calendar = () =>
  document.querySelector<HTMLElement>('[data-slot=calendar]')!

describe('language and direction are apart', () => {
  it.each([
    ['fa-IR', 'ltr' as const, '۱۰ آذر ۱۴۰۵', 'انتخاب تاریخ', 'jalali'],
    ['en-US', 'rtl' as const, 'Dec 1, 2026', 'Pick a date', undefined],
  ])('%s in %s', async (locale, direction, date, placeholder, kind) => {
    render(
      <DirectionProvider direction={direction}>
        <LocaleProvider locale={locale}>
          <DatePicker aria-label="set" defaultValue="2026-12-01" />
          <DatePicker />
        </LocaleProvider>
      </DirectionProvider>,
    )
    expect(screen.getByText(placeholder)).toBeTruthy()
    await userEvent.click(screen.getByText(date))
    await screen.findByRole('grid')
    expect(calendar().getAttribute('dir')).toBe(direction)
    expect(calendar().dataset.calendar).toBe(kind)
  })

  it('a direction alone changes no text', () => {
    render(
      <DirectionProvider direction="rtl">
        <DatePicker defaultValue="2026-12-01" />
      </DirectionProvider>,
    )
    expect(screen.getByText('Dec 1, 2026')).toBeTruthy()
  })
})

describe('a language Bonyad has no texts for', () => {
  it('German: its own texts, Intl names, Monday first, an ISO value', async () => {
    const onValueChange = vi.fn<(value: string | null) => void>()
    render(
      <LocaleProvider locale="de-DE" strings={GERMAN}>
        <DatePicker />
        <DatePicker
          aria-label="Lieferung"
          defaultValue="2026-12-01"
          onValueChange={onValueChange}
        />
      </LocaleProvider>,
    )
    expect(screen.getByText('Datum wählen')).toBeTruthy()
    await userEvent.click(screen.getByText('1. Dez. 2026'))
    const grid = await screen.findByRole('grid', { name: 'Dezember 2026' })
    expect(grid.querySelector('thead th')?.getAttribute('aria-label')).toBe(
      'Montag',
    )
    expect(screen.getByRole('button', { name: 'Nächster Monat' })).toBeTruthy()
    await userEvent.click(
      within(grid).getByRole('button', { name: /15\. Dezember 2026/ }),
    )
    expect(onValueChange).toHaveBeenLastCalledWith('2026-12-15')
  })

  it('Egyptian Arabic: Arabic digits, and English where a text is missing', async () => {
    render(
      <DirectionProvider direction="rtl">
        <LocaleProvider locale="ar-EG">
          <DateRangePicker
            defaultValue={{ from: '2026-12-01', to: '2026-12-06' }}
          />
          <DatePicker />
        </LocaleProvider>
      </DirectionProvider>,
    )
    expect(screen.getByText('Pick a date')).toBeTruthy()
    await userEvent.click(screen.getByText('١ ديسمبر ٢٠٢٦ – ٦ ديسمبر ٢٠٢٦'))
    const [grid] = await screen.findAllByRole('grid', {
      name: 'ديسمبر ٢٠٢٦',
    })
    expect(grid.textContent).toContain('١٥')
  })

  it('the tag picks the calendar and the digits', async () => {
    render(
      <LocaleProvider locale="fa-IR-u-ca-gregory-nu-latn">
        <DatePicker defaultValue="2026-12-01" />
      </LocaleProvider>,
    )
    await userEvent.click(screen.getByText('1 دسامبر 2026'))
    await screen.findByRole('grid', { name: 'دسامبر 2026' })
    expect(calendar().dataset.calendar).toBeUndefined()
  })

  it('a Persian calendar speaks the language of the locale', async () => {
    render(
      <LocaleProvider locale="en-US-u-ca-persian">
        <DatePicker defaultValue="2026-12-01" />
      </LocaleProvider>,
    )
    await userEvent.click(screen.getByText(/Azar 10, 1405/))
    expect(
      (await screen.findByRole('grid')).getAttribute('aria-label'),
    ).toContain('Azar 1405')
    expect(calendar().dataset.calendar).toBe('jalali')
  })
})

describe('numbers and money', () => {
  it('inputs show and read the locale, and report a number', async () => {
    const onValueChange = vi.fn<(value: number | null) => void>()
    render(
      <LocaleProvider locale="de-DE" currency="EUR">
        <MoneyInput
          aria-label="Preis"
          defaultValue={1250000}
          onValueChange={onValueChange}
        />
      </LocaleProvider>,
    )
    const input = screen.getByRole('spinbutton')
    expect(input).toHaveProperty('value', '1.250.000')
    expect(screen.getByText('€')).toBeTruthy()
    await userEvent.type(input, ',5')
    expect(onValueChange).toHaveBeenLastCalledWith(1250000.5)
  })

  it('has a unit only where there is one: toman in Persian, a prop, a currency', () => {
    const { container, rerender } = render(<MoneyInput defaultValue={5} />)
    expect(container.textContent).toBe('')
    rerender(<MoneyInput unit="USD" defaultValue={5} />)
    expect(container.textContent).toBe('USD')
    // A currency of its own brings its symbol and cents.
    rerender(<MoneyInput key="own" currency="USD" defaultValue={5.5} />)
    expect(container.textContent).toBe('$')
    expect(screen.getByRole<HTMLInputElement>('spinbutton').value).toBe('5.5')
    rerender(
      <LocaleProvider locale="fa-IR">
        <MoneyInput defaultValue={5} />
        <NumberInput defaultValue={5} locale="en-US" />
      </LocaleProvider>,
    )
    expect(container.textContent).toBe('تومان')
    expect(
      screen
        .getAllByRole<HTMLInputElement>('spinbutton')
        .map((input) => input.value),
    ).toEqual(['۵', '5'])
  })

  it('InputOTP shows the digits of the locale', () => {
    render(
      <LocaleProvider locale="ar-EG">
        <InputOTP maxLength={2} value="12" onChange={() => {}}>
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
          </InputOTPGroup>
        </InputOTP>
      </LocaleProvider>,
    )
    expect(
      document.querySelector('[data-slot=input-otp-group]')?.textContent,
    ).toBe('١٢')
  })
})

describe('LocaleProvider', () => {
  const Total = () => {
    const { locale, formatMoney } = useLocale()
    return (
      <p>
        {locale} {formatMoney(1250)}
      </p>
    )
  }

  it('a nested one changes the language and keeps the currency', () => {
    render(
      <LocaleProvider locale="de-DE" currency="EUR">
        <Total />
        <LocaleProvider locale="en-US">
          <Total />
        </LocaleProvider>
      </LocaleProvider>,
    )
    expect(
      [...document.querySelectorAll('p')].map((p) =>
        p.textContent?.replace(/\s/g, ' '),
      ),
    ).toEqual(['de-DE 1.250,00 €', 'en-US €1,250.00'])
  })
})
