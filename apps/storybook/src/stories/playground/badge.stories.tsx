import { Badge } from '@bonyad/ui/badge'
import type { Meta } from '@storybook/react-vite'
import { IconCheck } from '@tabler/icons-react'

import { choice, optional, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Badge', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    children: text('تحویل شد', 'متن نشان'),
    variant: choice(
      'default',
      ['default', 'secondary', 'destructive', 'outline', 'ghost', 'link'],
      'شکل نشان',
    ),
    color: optional(
      ['primary', 'secondary', 'success', 'warning', 'info', 'destructive'],
      'رنگ بر اساس معنی',
    ),
    icon: toggle(false, 'آیکن کنار متن'),
  },
  ({ children, icon, ...props }) => (
    <Badge {...props}>
      {icon && <IconCheck data-icon="inline-start" />}
      {children}
    </Badge>
  ),
)
