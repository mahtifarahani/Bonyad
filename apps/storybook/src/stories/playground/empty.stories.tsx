import { Button } from '@bonyad/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@bonyad/ui/empty'
import type { Meta } from '@storybook/react-vite'
import { IconPackage } from '@tabler/icons-react'

import { choice, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Empty', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    title: text('هنوز سفارشی نیست', 'عنوان'),
    description: text('اولین سفارش را ثبت کنید تا اینجا دیده شود.', 'توضیح'),
    media: choice('icon', ['default', 'icon'], 'شکل آیکن'),
    action: toggle(true, 'دکمهٔ شروع'),
  },
  ({ title, description, media, action }) => (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant={media}>
          <IconPackage />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {action && (
        <EmptyContent>
          <Button>ثبت سفارش</Button>
        </EmptyContent>
      )}
    </Empty>
  ),
)
