import type { ReactNode } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { DirectionProvider } from '@/components/ui/direction'
import { enUiStrings, UiStringsProvider } from '@/lib/ui-strings'

import { DatePicker } from './date-picker'
import { DateRangePicker } from './date-range-picker'
import { FileDropzone } from './file-dropzone'
import { MoneyInput } from './money-input'
import { PasswordInput } from './password-input'

const ltr = (node: ReactNode) =>
  render(<DirectionProvider direction="ltr">{node}</DirectionProvider>)

const PERSIAN = /[\u0600-\u06FF]/

describe('the additions in an LTR app', () => {
  it('DatePicker shows the Gregorian calendar and keeps an ISO value', async () => {
    const onValueChange = vi.fn<(value: string | null) => void>()
    ltr(
      <DatePicker
        aria-label="Delivery"
        defaultValue="2026-12-01"
        onValueChange={onValueChange}
        calendarProps={{ captionLayout: 'dropdown' }}
      />,
    )
    const trigger = screen.getByRole('button', { name: /Delivery/ })
    expect(trigger.textContent).toBe('Dec 1, 2026')
    await userEvent.click(trigger)
    const grid = await screen.findByRole('grid', { name: 'December 2026' })
    const popup = document.querySelector('[data-slot=popover-content]')!
    expect(popup.textContent).not.toMatch(PERSIAN)
    expect(
      popup.querySelector('[data-slot=calendar]')?.getAttribute('dir'),
    ).toBe('ltr')
    await userEvent.click(
      within(grid).getByRole('button', { name: /December 15th, 2026/ }),
    )
    expect(onValueChange).toHaveBeenLastCalledWith('2026-12-15')
    expect(trigger.textContent).toBe('Dec 15, 2026')
  })

  it('DateRangePicker is Gregorian, with English texts', async () => {
    ltr(
      <DateRangePicker
        aria-label="Period"
        clearable
        defaultValue={{ from: '2026-12-01', to: '2026-12-06' }}
      />,
    )
    const trigger = screen.getByRole('button', { name: /Period/ })
    expect(trigger.textContent).toBe('Dec 1, 2026 – Dec 6, 2026')
    await userEvent.click(trigger)
    await screen.findByRole('grid', { name: 'December 2026' })
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(trigger.textContent).toBe('Pick a date range')
  })

  it('no default text is Persian', () => {
    const { container } = ltr(
      <>
        <DatePicker />
        <DateRangePicker />
        <MoneyInput aria-label="Total" />
        <PasswordInput aria-label="Password" />
        <FileDropzone
          defaultValue={[
            new File(['x'.repeat(2048)], 'a.png'),
            new File(['x'.repeat(1.5 * 1024 * 1024)], 'b.png'),
          ]}
        />
      </>,
    )
    expect(container.innerHTML).not.toMatch(PERSIAN)
    expect(container.textContent).toContain('Pick a date')
    expect(container.textContent).toContain('Toman')
    expect(container.textContent).toContain('2 KB')
    expect(container.textContent).toContain('1.5 MB')
    expect(screen.getByRole('button', { name: 'Remove a.png' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Show password' })).toBeTruthy()
  })

  it('an LTR region with its own strings is still Gregorian', () => {
    render(
      <UiStringsProvider value={{ ...enUiStrings, 'Pick a date': 'Datum' }}>
        <DirectionProvider direction="ltr">
          <DatePicker />
          <DatePicker defaultValue="2026-12-01" />
        </DirectionProvider>
      </UiStringsProvider>,
    )
    expect(screen.getByText('Datum')).toBeTruthy()
    expect(screen.getByText('Dec 1, 2026')).toBeTruthy()
  })

  it('null still hides a FileDropzone text', () => {
    ltr(<FileDropzone description={null} />)
    expect(screen.queryByText(/Or choose one/)).toBeNull()
  })
})
