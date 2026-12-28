import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Truncate } from './truncate'

function mockOverflow(
  element: HTMLElement,
  {
    scrollWidth = 0,
    clientWidth = 0,
    scrollHeight = 0,
    clientHeight = 0,
  }: {
    scrollWidth?: number
    clientWidth?: number
    scrollHeight?: number
    clientHeight?: number
  },
) {
  Object.defineProperty(element, 'scrollWidth', {
    configurable: true,
    value: scrollWidth,
  })
  Object.defineProperty(element, 'clientWidth', {
    configurable: true,
    value: clientWidth,
  })
  Object.defineProperty(element, 'scrollHeight', {
    configurable: true,
    value: scrollHeight,
  })
  Object.defineProperty(element, 'clientHeight', {
    configurable: true,
    value: clientHeight,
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

  it('adds tabIndex={0} and focus ring to overflowing non-interactive text and opens the tooltip on Tab', async () => {
    const callbacks: ResizeObserverCallback[] = []
    class FakeResizeObserver {
      private callback: ResizeObserverCallback
      constructor(callback: ResizeObserverCallback) {
        this.callback = callback
        callbacks.push(callback)
      }
      observe() {}
      unobserve() {}
      disconnect() {}
      trigger() {
        this.callback([], this as unknown as ResizeObserver)
      }
    }
    vi.stubGlobal('ResizeObserver', FakeResizeObserver)

    try {
      const full = 'نشانی بسیار طولانی برای آزمایش دسترسی‌پذیری صفحه‌کلید'
      render(<Truncate className="max-w-32">{full}</Truncate>)
      const span = screen.getByText(full)

      // Not overflowing yet: no tabIndex, no focus ring.
      expect(span.getAttribute('tabindex')).toBeNull()
      expect(span.className).not.toContain('focus-visible:ring-2')

      // Simulate overflow and ResizeObserver firing.
      mockOverflow(span, { scrollWidth: 300, clientWidth: 120 })
      act(() => {
        for (const cb of callbacks) cb([], {} as ResizeObserver)
      })

      expect(span.getAttribute('tabindex')).toBe('0')
      expect(span.className).toContain('focus-visible:ring-2')
      expect(span.className).toContain('focus-visible:ring-ring/50')

      // Tab focuses the overflowing span and opens the tooltip.
      await userEvent.tab()
      await waitFor(() => {
        const popup = document.querySelector('[data-slot="tooltip-content"]')
        expect(popup?.textContent).toBe(full)
      })
      expect(document.activeElement).toBe(
        screen.getByRole('group', { name: full }),
      )
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('removes tabIndex when a resize eliminates overflow, and detects vertical overflow', () => {
    const callbacks: ResizeObserverCallback[] = []
    class FakeResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        callbacks.push(callback)
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal('ResizeObserver', FakeResizeObserver)

    try {
      render(
        <Truncate render={<div />} className="line-clamp-2">
          توضیحات چندخطی
        </Truncate>,
      )
      const box = screen.getByText('توضیحات چندخطی')

      mockOverflow(box, { scrollHeight: 80, clientHeight: 40 })
      act(() => {
        for (const cb of callbacks) cb([], {} as ResizeObserver)
      })
      expect(box.getAttribute('tabindex')).toBe('0')

      mockOverflow(box, { scrollHeight: 40, clientHeight: 40 })
      act(() => {
        for (const cb of callbacks) cb([], {} as ResizeObserver)
      })
      expect(box.getAttribute('tabindex')).toBeNull()
      expect(box.className).not.toContain('focus-visible:ring-2')
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('leaves interactive elements and elements with explicit tabIndex untouched when overflowing', () => {
    const callbacks: ResizeObserverCallback[] = []
    class FakeResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        callbacks.push(callback)
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal('ResizeObserver', FakeResizeObserver)

    try {
      render(
        <>
          <Truncate
            render={<button type="button" aria-label="دکمه طولانی" />}
            className="max-w-20"
          >
            دکمه طولانی
          </Truncate>
          <Truncate render={<span tabIndex={-1} />} className="max-w-20">
            متن با تب‌ایندکس
          </Truncate>
        </>,
      )

      const button = screen.getByRole('button', { name: 'دکمه طولانی' })
      const explicitSpan = screen.getByText('متن با تب‌ایندکس')

      mockOverflow(button, { scrollWidth: 200, clientWidth: 80 })
      mockOverflow(explicitSpan, { scrollWidth: 200, clientWidth: 80 })
      act(() => {
        for (const cb of callbacks) cb([], {} as ResizeObserver)
      })

      expect(button.getAttribute('tabindex')).toBeNull()
      expect(button.className).not.toContain('focus-visible:ring-2')

      expect(explicitSpan.getAttribute('tabindex')).toBe('-1')
      expect(explicitSpan.className).not.toContain('focus-visible:ring-2')
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
