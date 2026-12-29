import { Button } from '@bonyad/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import type { Meta } from '@storybook/react-vite'
import { IconCopy, IconPencil, IconTrash } from '@tabler/icons-react'

import { choice, number, playground, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'UI/Dropdown Menu',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    side: choice(
      'bottom',
      ['top', 'right', 'bottom', 'left', 'inline-start', 'inline-end'],
      'سمت باز شدن',
    ),
    align: choice('start', ['start', 'center', 'end'], 'هم‌ترازی با دکمه'),
    sideOffset: number(4, 'فاصله از دکمه', { min: 0, max: 24 }),
    disabled: toggle(false, 'غیرفعال بودن «ویرایش»'),
  },
  ({ disabled, ...props }) => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        کارها
      </DropdownMenuTrigger>
      <DropdownMenuContent {...props}>
        <DropdownMenuItem disabled={disabled}>
          <IconPencil />
          ویرایش
        </DropdownMenuItem>
        <DropdownMenuItem>
          <IconCopy />
          کپی
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <IconTrash />
          حذف
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
)
