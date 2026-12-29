import { Button } from '@bonyad/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@bonyad/ui/popover'
import type { Meta } from '@storybook/react-vite'

import { choice, number, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Popover', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    title: text('فیلتر سفارش‌ها', 'عنوان'),
    description: text('وضعیت و تاریخ را انتخاب کنید.', 'توضیح'),
    side: choice(
      'bottom',
      ['top', 'right', 'bottom', 'left', 'inline-start', 'inline-end'],
      'سمت باز شدن',
    ),
    align: choice('center', ['start', 'center', 'end'], 'هم‌ترازی با دکمه'),
    sideOffset: number(4, 'فاصله از دکمه', { min: 0, max: 24 }),
    openOnHover: toggle(false, 'باز شدن با رفتن موس'),
  },
  ({ title, description, openOnHover, ...props }) => (
    <Popover openOnHover={openOnHover}>
      <PopoverTrigger render={<Button variant="outline" />}>
        باز کردن
      </PopoverTrigger>
      <PopoverContent {...props}>
        <PopoverHeader>
          <PopoverTitle>{title}</PopoverTitle>
          <PopoverDescription>{description}</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  ),
)
