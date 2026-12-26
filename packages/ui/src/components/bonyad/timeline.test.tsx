import { IconCheck, IconTruck } from '@tabler/icons-react'
import { createAgent } from '@ui-sdk/react/agent'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { DirectionProvider } from '@/components/bonyad/direction'
import { renderPersian } from '@/test/persian'

import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from './timeline'

describe('Timeline', () => {
  it('formats dates with useLocale(), marks the current event, and supports arrow keys', async () => {
    renderPersian(
      <Timeline aria-label="تاریخچهٔ سفارش">
        <TimelineItem value="placed" status="complete">
          <TimelineMarker color="success">
            <IconCheck aria-hidden="true" />
          </TimelineMarker>
          <TimelineConnector />
          <TimelineTitle>ثبت سفارش</TimelineTitle>
          <TimelineTime dateTime="2026-12-01" />
          <TimelineDescription>پرداخت با موفقیت انجام شد.</TimelineDescription>
        </TimelineItem>
        <TimelineItem value="shipped" status="current">
          <TimelineMarker color="info">
            <IconTruck aria-hidden="true" />
          </TimelineMarker>
          <TimelineConnector />
          <TimelineTitle>تحویل به پیک</TimelineTitle>
          <TimelineTime dateTime="2026-12-02" />
        </TimelineItem>
        <TimelineItem value="delivered" status="upcoming">
          <TimelineMarker />
          <TimelineConnector />
          <TimelineTitle>تحویل نهایی</TimelineTitle>
          <TimelineTime dateTime="2026-12-03" />
        </TimelineItem>
      </Timeline>,
    )

    expect(screen.getByText('۱۰ آذر ۱۴۰۵')).toBeDefined()
    expect(screen.getByText('۱۱ آذر ۱۴۰۵')).toBeDefined()

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(items[1].getAttribute('aria-current')).toBe('step')

    items[1].focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(items[2])
    await userEvent.keyboard('{ArrowUp}')
    expect(document.activeElement).toBe(items[1])
  })

  it('formats dates in English when in LTR / en-US', () => {
    render(
      <DirectionProvider direction="ltr">
        <Timeline aria-label="Order history">
          <TimelineItem status="current">
            <TimelineMarker color="warning" />
            <TimelineConnector />
            <TimelineTitle>Awaiting payment</TimelineTitle>
            <TimelineTime dateTime="2026-12-01" />
          </TimelineItem>
        </Timeline>
      </DirectionProvider>,
    )

    expect(screen.getByText('Dec 1, 2026')).toBeDefined()
  })

  it('is exposed to the UI SDK agent bridge', () => {
    const agent = createAgent()
    renderPersian(
      <Timeline aria-label="رویدادهای سفارش">
        <TimelineItem status="complete">
          <TimelineMarker color="success" />
          <TimelineTitle>ثبت سفارش</TimelineTitle>
          <TimelineTime dateTime="2026-12-01" />
        </TimelineItem>
      </Timeline>,
    )

    const snapshot = agent.snapshot()
    const entry = snapshot.find((c) => c.label === 'رویدادهای سفارش')
    expect(entry).toBeDefined()
  })
})
