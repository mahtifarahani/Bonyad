import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { TooltipProvider } from '@/components/ui/tooltip'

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
  it('stays closed when the text fits without overflowing', () => {
    render(
      <TooltipProvider delay={0}>
        <Truncate className="max-w-40">متن کوتاه</Truncate>
      </TooltipProvider>,
    )
    const trigger = screen.getByText('متن کوتاه')
    expect(trigger.dataset.slot).toBe('truncate')
    expect(trigger.className).toContain('truncate')
    expect(trigger.className).toContain('max-w-40')

    mockOverflow(trigger, { scrollWidth: 80, clientWidth: 160 })
    fireEvent.pointerMove(trigger)
    fireEvent.mouseEnter(trigger)
    expect(document.querySelector('[data-slot="tooltip-content"]')).toBeNull()
  })

  it('opens a tooltip with the full text when the text overflows', async () => {
    const full = 'تهران، خیابان ولیعصر، نرسیده به میدان ونک، پلاک ۱۲۳۴'
    render(
      <TooltipProvider delay={0}>
        <Truncate className="max-w-40">{full}</Truncate>
      </TooltipProvider>,
    )
    const trigger = screen.getByText(full)
    mockOverflow(trigger, { scrollWidth: 320, clientWidth: 160 })

    fireEvent.pointerEnter(trigger, { pointerType: 'mouse' })
    fireEvent.mouseEnter(trigger)
    fireEvent.mouseMove(trigger)

    await waitFor(() => {
      const popup = document.querySelector('[data-slot="tooltip-content"]')
      expect(popup?.textContent).toBe(full)
    })
  })

  it('supports a custom render element and reads textContent for JSX children', async () => {
    render(
      <TooltipProvider delay={0}>
        <Truncate
          render={
            // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- children supply the link text
            <a href="#order" />
          }
          className="max-w-32"
        >
          <span>فایل سفارش‌های دی‌ماه ۱۴۰۵</span>
        </Truncate>
      </TooltipProvider>,
    )
    const link = screen.getByRole('link', { name: 'فایل سفارش‌های دی‌ماه ۱۴۰۵' })
    mockOverflow(link, { scrollWidth: 240, clientWidth: 120 })

    fireEvent.focus(link)
    await waitFor(() => {
      const popup = document.querySelector('[data-slot="tooltip-content"]')
      expect(popup?.textContent).toBe('فایل سفارش‌های دی‌ماه ۱۴۰۵')
    })
  })
})
