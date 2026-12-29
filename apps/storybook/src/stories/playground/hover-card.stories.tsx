import { Button } from '@bonyad/ui/button'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@bonyad/ui/hover-card'
import type { Meta } from '@storybook/react-vite'

import { choice, number, playground } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Hover Card', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    side: choice(
      'bottom',
      ['top', 'right', 'bottom', 'left', 'inline-start', 'inline-end'],
      'سمت باز شدن',
    ),
    align: choice('center', ['start', 'center', 'end'], 'هم‌ترازی با دکمه'),
    sideOffset: number(4, 'فاصله از دکمه', { min: 0, max: 24 }),
    delay: number(300, 'مکث پیش از نمایش، میلی‌ثانیه', {
      min: 0,
      max: 2000,
      step: 100,
    }),
  },
  ({ delay, ...props }) => (
    <HoverCard delay={delay}>
      <HoverCardTrigger render={<Button variant="outline" />}>
        سارا احمدی
      </HoverCardTrigger>
      <HoverCardContent {...props}>
        مشتری از فروردین ۱۴۰۳، با ۲۴ سفارش
      </HoverCardContent>
    </HoverCard>
  ),
)
