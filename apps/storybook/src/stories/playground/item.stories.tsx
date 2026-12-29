import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@bonyad/ui/item'
import { Button } from '@bonyad/ui/button'
import type { Meta } from '@storybook/react-vite'
import { IconPackage } from '@tabler/icons-react'

import { choice, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Item', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    title: text('بستهٔ شیراز', 'عنوان'),
    description: text('در حال ارسال، تحویل فردا', 'توضیح'),
    variant: choice('outline', ['default', 'outline', 'muted'], 'شکل'),
    size: choice('default', ['xs', 'sm', 'default'], 'اندازه'),
    action: toggle(true, 'دکمهٔ کناری'),
  },
  ({ title, description, action, ...props }) => (
    <Item className="max-w-md" {...props}>
      <ItemMedia variant="icon">
        <IconPackage />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{title}</ItemTitle>
        <ItemDescription>{description}</ItemDescription>
      </ItemContent>
      {action && (
        <ItemActions>
          <Button size="sm" variant="outline">
            جزئیات
          </Button>
        </ItemActions>
      )}
    </Item>
  ),
)
