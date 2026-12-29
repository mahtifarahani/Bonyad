import { Button } from '@bonyad/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'
import type { Meta } from '@storybook/react-vite'

import { choice, number, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Tooltip', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    content: text('افزودن به فهرست', 'متن راهنما'),
    side: choice(
      'top',
      ['top', 'right', 'bottom', 'left', 'inline-start', 'inline-end'],
      'سمت باز شدن',
    ),
    align: choice('center', ['start', 'center', 'end'], 'هم‌ترازی با دکمه'),
    sideOffset: number(4, 'فاصله از دکمه', { min: 0, max: 24 }),
    delay: number(600, 'مکث پیش از نمایش، میلی‌ثانیه', {
      min: 0,
      max: 2000,
      step: 100,
    }),
    disabled: toggle(false, 'غیرفعال'),
  },
  ({ content, delay, disabled, ...props }) => (
    <Tooltip delay={delay} disabled={disabled}>
      <TooltipTrigger render={<Button variant="outline" />}>
        موس را اینجا ببرید
      </TooltipTrigger>
      <TooltipContent {...props}>{content}</TooltipContent>
    </Tooltip>
  ),
)
