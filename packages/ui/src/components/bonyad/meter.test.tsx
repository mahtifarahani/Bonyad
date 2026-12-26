import { createAgent } from '@ui-sdk/react/agent'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { DirectionProvider } from '@/components/bonyad/direction'
import { renderPersian } from '@/test/persian'

import { Meter, MeterLabel, MeterValue } from './meter'

describe('Meter', () => {
  it('formats values in Persian digits and computes optimum/suboptimal/critical levels', () => {
    const { rerender } = renderPersian(
      <Meter value={40} low={60} high={85} optimum={0}>
        <MeterLabel>فضای مصرفی</MeterLabel>
        <MeterValue />
      </Meter>,
    )

    const meter = screen.getByRole('meter', { name: 'فضای مصرفی' })
    expect(meter.getAttribute('aria-valuenow')).toBe('40')
    expect(meter.getAttribute('data-level')).toBe('optimum')
    expect(meter.textContent).toContain('۴۰')

    rerender(
      <Meter value={75} low={60} high={85} optimum={0}>
        <MeterLabel>فضای مصرفی</MeterLabel>
        <MeterValue />
      </Meter>,
    )
    expect(meter.getAttribute('data-level')).toBe('suboptimal')

    rerender(
      <Meter value={92} low={60} high={85} optimum={0}>
        <MeterLabel>فضای مصرفی</MeterLabel>
        <MeterValue />
      </Meter>,
    )
    expect(meter.getAttribute('data-level')).toBe('critical')
  })

  it('handles higher-is-better optimum (stock level) in LTR', () => {
    render(
      <DirectionProvider direction="ltr">
        <Meter value={15} min={0} max={100} low={20} high={60} optimum={100}>
          <MeterLabel>Stock</MeterLabel>
          <MeterValue />
        </Meter>
      </DirectionProvider>,
    )

    const meter = screen.getByRole('meter', { name: 'Stock' })
    expect(meter.getAttribute('data-level')).toBe('critical')
    expect(meter.textContent).toContain('15%')
  })

  it('is visible through the UI SDK agent bridge', () => {
    const agent = createAgent()
    renderPersian(
      <Meter value={68}>
        <MeterLabel>سهمیهٔ ماهانه</MeterLabel>
        <MeterValue />
      </Meter>,
    )

    const entry = agent.snapshot().find((c) => c.label === 'سهمیهٔ ماهانه')
    expect(entry).toBeDefined()
    expect(entry?.value).toBe(68)
  })
})
