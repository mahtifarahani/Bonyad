import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Truncate } from './truncate'

function mockOverflow(
  element: HTMLElement,
  { scrollWidth, clientWidth }: { scrollWidth: number; clientWidth: number },
) {
  Object.defineProperty(element, 'scrollWidth', {
    configurable: true,
    value: scrollWidth,
  })
  Object.defineProperty(element, 'clientWidth', {
    configurable: true,
    value: clientWidth,
  })
}

describe('Truncate', () => {
  it('stays a plain element without Tooltip or ui-sdk warnings when the text fits', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      render(<Truncate className="max-w-40">متن کوتاه</Truncate>)
      const trigger = screen.getByText('متن کوتاه')
      expect(trigger.className).toContain('truncate')
      expect(trigger.className).toContain('max-w-40')
      expect(trigger.getAttribute('aria-label')).toBeNull()
      expect(trigger.getAttribute('role')).toBeNull()

      mockOverflow(trigger, { scrollWidth: 80, clientWidth: 160 })
      fireEvent.pointerEnter(trigger, { pointerType: 'mouse' })
      fireEvent.pointerMove(trigger)
      fireEvent.mouseEnter(trigger)
      expect(document.querySelector('[data-slot="tooltip-content"]')).toBeNull()
      // The same text is no description of itself.
      expect(screen.queryByRole('tooltip', { hidden: true })).toBeNull()

      await new Promise((resolve) => setTimeout(resolve, 20))
      expect(warn).not.toHaveBeenCalled()
    } finally {
      warn.mockRestore()
    }
  })

  it('opens a tooltip with the full text when the text overflows without ui-sdk warnings', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const full = 'تهران، خیابان ولیعصر، نرسیده به میدان ونک، پلاک ۱۲۳۴'
      render(<Truncate className="max-w-40">{full}</Truncate>)
      const trigger = screen.getByText(full)
      mockOverflow(trigger, { scrollWidth: 320, clientWidth: 160 })

      fireEvent.pointerEnter(trigger, { pointerType: 'mouse' })
      fireEvent.mouseEnter(trigger)
      fireEvent.mouseMove(trigger)

      await waitFor(() => {
        const popup = document.querySelector('[data-slot="tooltip-content"]')
        expect(popup?.textContent).toBe(full)
      })
      const activeTrigger = screen.getByRole('group', { name: full })
      expect(activeTrigger.getAttribute('aria-label')).toBe(full)

      await new Promise((resolve) => setTimeout(resolve, 20))
      expect(warn).not.toHaveBeenCalled()
    } finally {
      warn.mockRestore()
    }
  })

  it('supports a custom render element and reads textContent for JSX children', async () => {
    render(
      <Truncate
        render={
          // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- children supply the link text
          <a href="#order" />
        }
        className="max-w-32"
      >
        <span>فایل سفارش‌های دی‌ماه ۱۴۰۵</span>
      </Truncate>,
    )
    const link = screen.getByRole('link', { name: 'فایل سفارش‌های دی‌ماه ۱۴۰۵' })
    mockOverflow(link, { scrollWidth: 240, clientWidth: 120 })

    await userEvent.tab()
    expect(document.activeElement).toBe(
      screen.getByRole('link', { name: 'فایل سفارش‌های دی‌ماه ۱۴۰۵' }),
    )
    await waitFor(() => {
      const popup = document.querySelector('[data-slot="tooltip-content"]')
      expect(popup?.textContent).toBe('فایل سفارش‌های دی‌ماه ۱۴۰۵')
    })
  })
})
