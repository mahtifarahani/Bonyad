import { createAgent } from '@ui-sdk/react/agent'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { DirectionProvider } from '@/components/bonyad/direction'
import { renderPersian } from '@/test/persian'

import { SegmentedControl, SegmentedControlItem } from './segmented-control'

describe('SegmentedControl', () => {
  it('selects an item by click and keyboard, skipping disabled items', async () => {
    const onValueChange = vi.fn<(value: string | null) => void>()
    renderPersian(
      <SegmentedControl
        aria-label="دورهٔ پرداخت"
        defaultValue="monthly"
        onValueChange={onValueChange}
      >
        <SegmentedControlItem value="monthly">ماهانه</SegmentedControlItem>
        <SegmentedControlItem value="yearly">سالانه</SegmentedControlItem>
        <SegmentedControlItem value="lifetime" disabled>
          مادام‌العمر
        </SegmentedControlItem>
      </SegmentedControl>,
    )

    const monthly = screen.getByRole('radio', { name: 'ماهانه' })
    const yearly = screen.getByRole('radio', { name: 'سالانه' })
    expect(monthly.getAttribute('aria-checked')).toBe('true')

    await userEvent.click(yearly)
    expect(onValueChange).toHaveBeenLastCalledWith('yearly', expect.anything())
    expect(yearly.getAttribute('aria-checked')).toBe('true')

    yearly.focus()
    await userEvent.keyboard('{ArrowDown}')
    // Wraps past disabled item back to monthly.
    expect(onValueChange).toHaveBeenLastCalledWith('monthly', expect.anything())
  })

  it('works controlled and in LTR', async () => {
    function Controlled() {
      const [view, setView] = useState<string | null>('list')
      return (
        <DirectionProvider direction="ltr">
          <SegmentedControl
            aria-label="View"
            value={view}
            onValueChange={(next) => setView(next)}
          >
            <SegmentedControlItem value="list">List</SegmentedControlItem>
            <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
          </SegmentedControl>
        </DirectionProvider>
      )
    }

    render(<Controlled />)
    const grid = screen.getByRole('radio', { name: 'Grid' })
    await userEvent.click(grid)
    expect(grid.getAttribute('aria-checked')).toBe('true')
  })

  it('is visible and controllable through the UI SDK agent bridge', async () => {
    const agent = createAgent()
    const onValueChange = vi.fn<(value: string | null) => void>()
    renderPersian(
      <SegmentedControl
        aria-label="نمای فهرست"
        defaultValue="table"
        onValueChange={onValueChange}
      >
        <SegmentedControlItem value="table">جدول</SegmentedControlItem>
        <SegmentedControlItem value="cards">کارت</SegmentedControlItem>
      </SegmentedControl>,
    )

    const entry = agent.snapshot().find((c) => c.label === 'نمای فهرست')
    expect(entry).toBeDefined()
    expect(entry?.value).toBe('table')

    await act(async () => {
      const res = await agent.act({
        steps: [{ ref: 'نمای فهرست', action: 'setValue', args: ['cards'] }],
      })
      expect(res.ok).toBe(true)
    })
    expect(onValueChange).toHaveBeenLastCalledWith('cards', expect.anything())
  })
})
