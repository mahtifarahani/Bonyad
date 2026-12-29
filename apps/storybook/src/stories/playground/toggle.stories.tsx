import { Toggle } from '@bonyad/ui/toggle'
import type { Meta } from '@storybook/react-vite'
import { IconBold } from '@tabler/icons-react'

import { choice, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Toggle', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    children: text('پررنگ', 'متن'),
    variant: choice('default', ['default', 'outline'], 'شکل'),
    size: choice('default', ['sm', 'default', 'lg'], 'اندازه'),
    disabled: toggle(false, 'غیرفعال'),
  },
  ({ children, ...props }) => (
    <Toggle {...props}>
      <IconBold />
      {children}
    </Toggle>
  ),
)
