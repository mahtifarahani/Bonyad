import { Truncate } from '@bonyad/ui/truncate'
import type { Meta } from '@storybook/react-vite'

import { choice, number, playground, text } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'Bonyad/Truncate',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    children: text(
      'تهران، خیابان ولیعصر، نرسیده به میدان ونک، پلاک ۱۲۳۴، طبقهٔ سوم',
      'متن',
    ),
    width: number(200, 'عرض، پیکسل', { min: 80, max: 600, step: 10 }),
    side: choice('top', ['top', 'right', 'bottom', 'left'], 'سمت راهنما'),
  },
  ({ width, ...props }) => (
    <div style={{ width }}>
      <Truncate {...props} />
    </div>
  ),
)
