import { Button } from '@bonyad/ui/button'
import { ButtonGroup } from '@bonyad/ui/button-group'
import type { Meta } from '@storybook/react-vite'

import { choice, playground, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'UI/Button Group',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    orientation: choice('horizontal', ['horizontal', 'vertical'], 'چیدمان'),
    variant: choice(
      'outline',
      ['default', 'secondary', 'outline'],
      'شکل دکمه‌ها',
    ),
    size: choice('default', ['xs', 'sm', 'default', 'lg'], 'اندازه'),
    disabled: toggle(false, 'غیرفعال'),
  },
  ({ orientation, ...props }) => (
    <ButtonGroup orientation={orientation} aria-label="بازهٔ گزارش">
      <Button {...props}>روز</Button>
      <Button {...props}>هفته</Button>
      <Button {...props}>ماه</Button>
    </ButtonGroup>
  ),
)
