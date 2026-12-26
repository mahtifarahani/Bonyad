import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderPersian } from '@/test/persian'

import { DateRangePicker, type DateRangeValue } from './date-range-picker'

const desktopWidth = window.innerWidth
afterEach(() => {
  window.innerWidth = desktopWidth
})

describe('DateRangePicker', () => {
  it('picks a range in two clicks and shows it on the trigger', async () => {
    const onValueChange = vi.fn<(value: DateRangeValue | null) => void>()
    renderPersian(
      <DateRangePicker
        aria-label="بازه"
        defaultValue={{ from: '2026-12-01', to: '2026-12-01' }}
        onValueChange={onValueChange}
      />,
    )
    const trigger = screen.getByRole('button', { name: /بازه/ })
    expect(trigger.hasAttribute('data-active')).toBe(true)

    await userEvent.click(trigger)
    const [grid] = await screen.findAllByRole('grid')
    await userEvent.click(
      within(grid).getByRole('button', { name: /۱۵-ام آذر/ }),
    )
    expect(onValueChange).toHaveBeenLastCalledWith({
      from: '2026-12-01',
      to: '2026-12-06',
    })
    expect(trigger.textContent).toContain('۱۰ آذر ۱۴۰۵ تا ۱۵ آذر ۱۴۰۵')
  })

  it('has no active state and no clear button while empty', async () => {
    renderPersian(<DateRangePicker aria-label="بازه" clearable />)
    const trigger = screen.getByRole('button', { name: /بازه/ })
    expect(trigger.hasAttribute('data-active')).toBe(false)
    expect(trigger.textContent).toContain('انتخاب بازهٔ تاریخ')
    await userEvent.click(trigger)
    await screen.findAllByRole('grid')
    expect(screen.queryByRole('button', { name: 'پاک کردن' })).toBeNull()
  })

  it('lets children replace the trigger content', () => {
    renderPersian(
      <DateRangePicker aria-label="بازه">
        <span>تاریخ ثبت</span>
      </DateRangePicker>,
    )
    expect(screen.getByRole('button', { name: /بازه/ }).textContent).toBe(
      'تاریخ ثبت',
    )
  })

  it('clears the range with the clearable button and closes', async () => {
    const onValueChange = vi.fn<(value: DateRangeValue | null) => void>()
    renderPersian(
      <DateRangePicker
        aria-label="بازه"
        clearable
        clearLabel="Clear"
        defaultValue={{ from: '2026-12-01', to: '2026-12-06' }}
        onValueChange={onValueChange}
      />,
    )
    const trigger = screen.getByRole('button', { name: /بازه/ })
    await userEvent.click(trigger)
    const [grid] = await screen.findAllByRole('grid')
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onValueChange).toHaveBeenLastCalledWith(null)
    expect(grid.isConnected).toBe(false)
    expect(trigger.hasAttribute('data-active')).toBe(false)
    expect(trigger.textContent).toContain('انتخاب بازهٔ تاریخ')
  })

  it('shows two months on desktop and one on mobile', async () => {
    const { unmount } = renderPersian(<DateRangePicker aria-label="بازه" />)
    await userEvent.click(screen.getByRole('button', { name: /بازه/ }))
    expect(await screen.findAllByRole('grid')).toHaveLength(2)
    unmount()

    window.innerWidth = 375
    renderPersian(<DateRangePicker aria-label="بازه" />)
    await userEvent.click(screen.getByRole('button', { name: /بازه/ }))
    expect(await screen.findAllByRole('grid')).toHaveLength(1)
  })

  it('keeps an explicit numberOfMonths on mobile', async () => {
    window.innerWidth = 375
    renderPersian(<DateRangePicker aria-label="بازه" numberOfMonths={2} />)
    await userEvent.click(screen.getByRole('button', { name: /بازه/ }))
    expect(await screen.findAllByRole('grid')).toHaveLength(2)
  })

  it('ignores invalid ISO strings without throwing and truncates the trigger label', () => {
    const { rerender } = renderPersian(
      <DateRangePicker aria-label="بازه" value={{ from: '' }} />,
    )
    const trigger = screen.getByRole('button', { name: /بازه/ })
    expect(trigger.hasAttribute('data-empty')).toBe(true)
    expect(trigger.textContent).toContain('انتخاب بازهٔ تاریخ')

    rerender(
      <DateRangePicker
        aria-label="بازه"
        value={{ from: '2026-12-01', to: 'invalid' }}
      />,
    )
    expect(trigger.hasAttribute('data-empty')).toBe(false)
    const label = trigger.querySelector('span')
    expect(label?.textContent).toBe('۱۰ آذر ۱۴۰۵')
    expect(label?.className).toContain('truncate')
    expect(label?.className).toContain('min-w-0')
  })
})
