import { Toolbar, ToolbarButton, ToolbarSeparator } from '@bonyad/ui/toolbar'
import type { Meta } from '@storybook/react-vite'
import { IconBold, IconItalic, IconLink } from '@tabler/icons-react'

import { choice, playground, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'Bonyad/Toolbar', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    orientation: choice('horizontal', ['horizontal', 'vertical'], 'چیدمان'),
    disabled: toggle(false, 'غیرفعال'),
  },
  (props) => (
    <Toolbar aria-label="قالب متن" {...props}>
      <ToolbarButton aria-label="پررنگ">
        <IconBold />
      </ToolbarButton>
      <ToolbarButton aria-label="کج">
        <IconItalic />
      </ToolbarButton>
      <ToolbarSeparator />
      <ToolbarButton aria-label="پیوند">
        <IconLink />
      </ToolbarButton>
    </Toolbar>
  ),
)
