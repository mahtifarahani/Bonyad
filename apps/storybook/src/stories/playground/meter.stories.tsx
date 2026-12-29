import { Meter, MeterLabel, MeterValue } from '@bonyad/ui/meter'
import type { Meta } from '@storybook/react-vite'

import { number, optional, playground, text } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'Bonyad/Meter', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    label: text('فضای پرشدهٔ انبار', 'عنوان'),
    value: number(74, 'مقدار', { min: 0, max: 100 }),
    low: number(60, 'مرز پایین', { min: 0, max: 100 }),
    high: number(85, 'مرز بالا', { min: 0, max: 100 }),
    optimum: number(0, 'مقدار ایده‌آل؛ رنگ از روی آن انتخاب می‌شود', {
      min: 0,
      max: 100,
    }),
    color: optional(
      ['primary', 'success', 'warning', 'info', 'destructive'],
      'رنگ ثابت به‌جای رنگ خودکار',
    ),
  },
  ({ label, ...props }) => (
    <Meter className="w-full max-w-sm" {...props}>
      <MeterLabel>{label}</MeterLabel>
      <MeterValue />
    </Meter>
  ),
)
