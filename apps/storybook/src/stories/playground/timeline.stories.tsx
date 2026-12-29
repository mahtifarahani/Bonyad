import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from '@bonyad/ui/timeline'
import type { Meta } from '@storybook/react-vite'
import { IconCheck } from '@tabler/icons-react'

import { choice, playground } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'Bonyad/Timeline',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    color: choice(
      'success',
      ['default', 'primary', 'success', 'warning', 'info', 'destructive'],
      'رنگ مرحلهٔ انجام‌شده',
    ),
    status: choice(
      'current',
      ['complete', 'current', 'upcoming'],
      'وضعیت مرحلهٔ آخر',
    ),
  },
  ({ color, status }) => (
    <Timeline aria-label="وضعیت سفارش" className="w-full max-w-sm">
      <TimelineItem status="complete">
        <TimelineMarker color={color}>
          <IconCheck />
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>ثبت سفارش</TimelineTitle>
        <TimelineTime dateTime="2026-12-01" />
        <TimelineDescription>پرداخت تأیید شد.</TimelineDescription>
      </TimelineItem>
      <TimelineItem status={status}>
        <TimelineMarker color="info" />
        <TimelineTitle>ارسال</TimelineTitle>
        <TimelineTime dateTime="2026-12-02" />
      </TimelineItem>
    </Timeline>
  ),
)
