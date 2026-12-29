import { Avatar, AvatarFallback } from '@bonyad/ui/avatar'
import type { Meta } from '@storybook/react-vite'

import { choice, playground, text } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Avatar', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    initials: text('سا', 'حروف نام، وقتی عکسی نیست'),
    size: choice('default', ['sm', 'default', 'lg'], 'اندازه'),
  },
  ({ initials, ...props }) => (
    <Avatar {...props}>
      <AvatarFallback>{initials}</AvatarFallback>
    </Avatar>
  ),
)
