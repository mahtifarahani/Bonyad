import { createAgent } from '@ui-sdk/react/agent'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import {
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  type WaterfallData,
  WaterfallHeaderRow,
  WaterfallRow,
  WaterfallRowHeader,
} from '@/components/bonyad/waterfall'
import { renderPersian } from '@/test/persian'

const trace: WaterfallData = [
  {
    value: 'checkout',
    label: 'POST /checkout',
    start: 0,
    duration: 1200,
    children: [
      { value: 'auth', label: 'auth.verify', start: 12, duration: 64 },
    ],
  },
  { value: 'email', label: 'email.enqueue', start: 1200, duration: 30 },
]
const row = (name: RegExp) => screen.getByRole('row', { name })

describe('Waterfall', () => {
  it("says each bar's times in the app's language and digits", () => {
    render(<Waterfall aria-label="Trace" items={trace} />)
    expect(
      screen.getByRole('gridcell', { name: 'Starts at 0 ms, lasts 1.2 sec' }),
    ).toBeTruthy()
  })

  it('writes them in Persian, on the axis too', () => {
    renderPersian(
      <Waterfall aria-label="ردیابی" items={trace}>
        <WaterfallHeaderRow>
          <WaterfallColumnHeader>بخش</WaterfallColumnHeader>
          <WaterfallColumnHeader aria-label="زمان">
            <WaterfallAxis maxTicks={3} />
          </WaterfallColumnHeader>
        </WaterfallHeaderRow>
        <WaterfallRow value="email">
          <WaterfallRowHeader>email.enqueue</WaterfallRowHeader>
          <WaterfallCell>۲۰۰</WaterfallCell>
          <WaterfallBar />
        </WaterfallRow>
      </Waterfall>,
    )
    expect(
      screen.getByRole('gridcell', {
        name: 'شروع در ۱٫۲ ثانیه، مدت ۳۰ میلی‌ثانیه',
      }),
    ).toBeTruthy()
    const axis = document.querySelector('[data-slot="waterfall-axis"]')
    expect(axis?.textContent).toContain('۰٫۵')
    expect(axis?.textContent).not.toMatch(/[0-9]/)
  })

  it.each([
    ['rtl', '{ArrowLeft}', '{ArrowRight}'],
    ['ltr', '{ArrowRight}', '{ArrowLeft}'],
  ] as const)(
    'opens a span and walks its cells along the line in %s',
    async (dir, along, back) => {
      const onValueChange = vi.fn<(value: string | null) => void>()
      render(
        <div dir={dir}>
          <Waterfall
            aria-label="Trace"
            items={trace}
            onValueChange={(value) => onValueChange(value)}
          />
        </div>,
      )
      expect(screen.getAllByRole('row')).toHaveLength(2)
      await userEvent.tab()
      await userEvent.keyboard(along)
      expect(screen.getAllByRole('row')).toHaveLength(3)
      await userEvent.keyboard(along)
      expect(document.activeElement?.role ?? '').toBe('rowheader')
      await userEvent.keyboard(`${back}{ArrowDown}{Enter}`)
      expect(document.activeElement).toBe(row(/auth\.verify/))
      expect(onValueChange).toHaveBeenLastCalledWith('auth')
    },
  )

  it('is read and driven by an agent', async () => {
    const agent = createAgent()
    render(<Waterfall aria-label="Trace" items={trace} />)
    await act(async () => {
      await agent.act({
        steps: [
          { ref: 'Trace', action: 'expandAll', args: [] },
          { ref: 'Trace', action: 'setValue', args: ['auth'] },
        ],
      })
    })
    expect(
      agent.snapshot().find(({ label }) => label === 'Trace'),
    ).toMatchObject({
      component: 'waterfall',
      value: 'auth',
      expanded: ['checkout'],
    })
  })
})
