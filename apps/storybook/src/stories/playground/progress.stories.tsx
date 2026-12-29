import { Progress, ProgressLabel, ProgressValue } from '@bonyad/ui/progress'
import type { Meta } from '@storybook/react-vite'

import { number, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Progress', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    label: text('بارگذاری فایل', 'عنوان'),
    value: number(56, 'مقدار', { min: 0, max: 100 }),
    indeterminate: toggle(false, 'مقدار معلوم نیست'),
    showValue: toggle(true, 'نمایش عدد'),
  },
  ({ label, value, indeterminate, showValue }) => (
    <Progress className="max-w-sm" value={indeterminate ? null : value}>
      <ProgressLabel>{label}</ProgressLabel>
      {showValue && !indeterminate && <ProgressValue />}
    </Progress>
  ),
)
