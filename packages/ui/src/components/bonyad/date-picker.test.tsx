import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderPersian } from '@/test/persian'

import { DatePicker } from './date-picker'
import { DateRangePicker, type DateRangeValue } from './date-range-picker'
import { JalaliCalendar } from './jalali-calendar'

describe('JalaliCalendar', () => {
  it('shows the Jalali month, Persian digits and a Saturday-first week, right to left', () => {
    const { container } = renderPersian(
      <JalaliCalendar mode="single" defaultMonth={new Date(2026, 11, 1)} />,
    )
    expect(screen.getByRole('grid', { name: 'آذر ۱۴۰۵' })).toBeTruthy()
    expect(
      container.querySelector('thead th')?.getAttribute('aria-label'),
    ).toBe('شنبه')
    expect(
      screen.getByRole('button', { name: 'یک‌شنبه ۱-ام آذر ۱۴۰۵' }).textContent,
    ).toBe('۱')
    expect(
      container.querySelector('[data-slot="calendar"]')?.getAttribute('dir'),
    ).toBe('rtl')
  })
})

describe('DatePicker', () => {
  it('has the chosen date in its name, after its label', () => {
    renderPersian(
      <>
        <label htmlFor="due">سررسید</label>
        <DatePicker id="due" defaultValue="2026-12-01" />
        <DatePicker aria-label="روز" defaultValue="2026-12-01" />
        <span id="start">شروع</span>
        <DatePicker aria-labelledby="start" />
      </>,
    )
    expect(screen.getByRole('button', { name: 'سررسید ۱۰ آذر ۱۴۰۵' }).id).toBe(
      'due',
    )
    expect(screen.getByRole('button', { name: 'روز ۱۰ آذر ۱۴۰۵' })).toBeTruthy()
    expect(
      screen.getByRole('button', { name: 'شروع انتخاب تاریخ' }),
    ).toBeTruthy()
  })

  it('opens from the keyboard on the selected day and reports the choice as an ISO date', async () => {
    const onValueChange = vi.fn<(value: string | null) => void>()
    renderPersian(
      <DatePicker
        aria-label="تاریخ تحویل"
        defaultValue="2026-12-01"
        onValueChange={onValueChange}
      />,
    )
    const trigger = screen.getByRole('button', { name: /تاریخ تحویل/ })
    expect(trigger.textContent).toContain('۱۰ آذر ۱۴۰۵')

    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    const grid = await screen.findByRole('grid', { name: 'آذر ۱۴۰۵' })
    // Focus starts on the selected day (arrow keys are DayPicker's; see the Storybook interaction tests).
    expect(document.activeElement?.getAttribute('aria-label')).toContain(
      '۱۰-ام آذر ۱۴۰۵',
    )

    await userEvent.click(
      within(grid).getByRole('button', { name: /۱۱-ام آذر/ }),
    )
    expect(onValueChange).toHaveBeenLastCalledWith('2026-12-02')
    expect(grid.isConnected).toBe(false)
    expect(trigger.textContent).toContain('۱۱ آذر ۱۴۰۵')
  })

  it('takes an array of matchers for the days that cannot be picked', async () => {
    // As in the TSDoc: no past days (today stays), no Fridays.
    renderPersian(
      <DatePicker
        aria-label="روز رزرو"
        defaultValue="2026-12-01"
        calendarProps={{
          disabled: [{ before: new Date(2026, 11, 1, 15) }, { dayOfWeek: [5] }],
        }}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: /روز رزرو/ }))
    const grid = await screen.findByRole('grid', { name: 'آذر ۱۴۰۵' })
    const disabled = (name: RegExp) =>
      within(grid).getByRole<HTMLButtonElement>('button', { name }).disabled
    expect(disabled(/ ۹-ام آذر/)).toBe(true)
    expect(disabled(/ ۱۰-ام آذر/)).toBe(false)
    expect(disabled(/^جمعه ۱۳-ام آذر/)).toBe(true)
    expect(disabled(/ ۱۴-ام آذر/)).toBe(false)
  })

  it('reaches a birth date through Jalali month and year dropdowns', async () => {
    const onValueChange = vi.fn<(value: string | null) => void>()
    renderPersian(
      <DatePicker
        aria-label="تاریخ تولد"
        onValueChange={onValueChange}
        calendarProps={{
          today: new Date(2026, 11, 1),
          captionLayout: 'dropdown',
          startMonth: new Date(1930, 0),
          endMonth: new Date(2026, 11, 1),
        }}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: /تاریخ تولد/ }))
    const year = await screen.findByRole('combobox', { name: /سال/ })
    const labels = within(year)
      .getAllByRole('option')
      .map((option) => option.textContent)
    expect([labels[0], labels.at(-1)]).toEqual(['۱۳۰۸', '۱۴۰۵'])
    const month = screen.getByRole('combobox', { name: /ماه/ })
    // Dey 1405 is after `endMonth`.
    expect(
      within(month).getByRole<HTMLOptionElement>('option', { name: 'دی' })
        .disabled,
    ).toBe(true)
    await userEvent.selectOptions(year, '۱۳۷۰')
    await userEvent.selectOptions(month, 'مرداد')
    await userEvent.click(
      screen.getByRole('button', { name: /۱۲-ام مرداد ۱۳۷۰/ }),
    )
    expect(onValueChange).toHaveBeenLastCalledWith('1991-08-03')
  })

  it('shows the placeholder when empty', () => {
    renderPersian(<DatePicker aria-label="تاریخ" />)
    expect(
      screen.getByRole('button', { name: /^تاریخ/ }).textContent,
    ).toContain('انتخاب تاریخ')
  })

  it('treats malformed or non-ISO strings as empty instead of throwing and truncates the trigger label', () => {
    const { rerender } = renderPersian(
      <DatePicker aria-label="تاریخ" value="not-a-date" />,
    )
    const trigger = screen.getByRole('button', { name: /^تاریخ/ })
    expect(trigger.textContent).toContain('انتخاب تاریخ')
    expect(trigger.hasAttribute('data-empty')).toBe(true)

    rerender(<DatePicker aria-label="تاریخ" value="2026-12-01T10:00:00Z" />)
    expect(trigger.hasAttribute('data-empty')).toBe(true)

    rerender(<DatePicker aria-label="تاریخ" value="2026-13-45" />)
    expect(trigger.hasAttribute('data-empty')).toBe(true)

    rerender(<DatePicker aria-label="تاریخ" value="2026-12-01" />)
    const label = trigger.querySelector('span')
    expect(label?.textContent).toBe('۱۰ آذر ۱۴۰۵')
    expect(label?.className).toContain('truncate')
    expect(label?.className).toContain('min-w-0')
  })

  it('uses mobile 16px text scaling (text-base md:text-sm) and fixed 6-week calendar rows', async () => {
    renderPersian(<DatePicker aria-label="تاریخ" defaultValue="2026-12-01" />)
    const trigger = screen.getByRole('button', { name: /تاریخ/ })
    expect(trigger.className).toContain('text-base')
    expect(trigger.className).toContain('md:text-sm')

    await userEvent.click(trigger)
    const grid = await screen.findByRole('grid', { name: 'آذر ۱۴۰۵' })
    expect(grid.querySelectorAll('tbody tr')).toHaveLength(6)
  })
})

describe('DateRangePicker', () => {
  it('reports { from, to } as ISO dates', async () => {
    const onValueChange = vi.fn<(value: DateRangeValue | null) => void>()
    renderPersian(
      <DateRangePicker
        aria-label="بازه"
        defaultValue={{ from: '2026-12-01' }}
        onValueChange={onValueChange}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: /بازه/ }))
    const grids = await screen.findAllByRole('grid')
    await userEvent.click(
      within(grids[0]).getByRole('button', { name: /۱۵-ام آذر/ }),
    )
    expect(onValueChange).toHaveBeenLastCalledWith({
      from: '2026-12-01',
      to: '2026-12-06',
    })
  })
})
