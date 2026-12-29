import { Separator } from '@bonyad/ui/separator'
import type { Meta } from '@storybook/react-vite'

import { choice, playground } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Separator', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    orientation: choice('horizontal', ['horizontal', 'vertical'], 'جهت'),
  },
  (props) => (
    <div
      className={
        props.orientation === 'vertical'
          ? 'flex h-6 items-center gap-4'
          : 'flex w-full max-w-sm flex-col gap-4'
      }
    >
      <span>سفارش‌ها</span>
      <Separator {...props} />
      <span>مشتری‌ها</span>
    </div>
  ),
)
