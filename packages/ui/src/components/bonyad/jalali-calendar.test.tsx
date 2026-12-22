import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { BookingsMonth } from '@/test/jalali-calendar-example'

const read = (path: string) =>
  readFileSync(join(import.meta.dirname, path), 'utf8')

describe('JalaliCalendar month view example', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 1) })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('is the TSDoc example', () => {
    const doc = read('./jalali-calendar.tsx').replace(/^ \* ?/gm, '')
    const code = read('../../test/jalali-calendar-example.tsx')
      .replace("'@/components/ui/calendar'", "'@bonyad/ui/calendar'")
      .replace(
        "'@/components/bonyad/jalali-calendar'",
        "'@bonyad/ui/jalali-calendar'",
      )
    expect(doc).toContain(code)
  })

  it('marks the booked days, moves by Jalali month and selects a day', () => {
    // 14 Azar and 11 Dey 1405
    render(
      <BookingsMonth
        bookedDays={[new Date(2026, 11, 5), new Date(2027, 0, 1)]}
      />,
    )
    const grid = () => screen.getByRole('grid').getAttribute('aria-label')
    const booked = () => screen.getAllByRole('button', { name: /رزرو شده/ })
    expect(grid()).toContain('آذر')
    expect(booked().map((day) => day.textContent)).toEqual(['۱۴'])

    fireEvent.click(booked()[0]!)
    expect(booked()[0]!.closest('td')!.ariaSelected).toBe('true')

    fireEvent.click(document.querySelector('.rdp-button_next')!)
    expect(grid()).toContain('دی')
    expect(booked().map((day) => day.textContent)).toEqual(['۱۱'])
  })
})
