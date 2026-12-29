import { Slider } from '@bonyad/ui/slider'
import type { Meta } from '@storybook/react-vite'

import { choice, number, playground, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Slider', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    min: number(0, 'کمترین مقدار', { min: 0, max: 50 }),
    max: number(100, 'بیشترین مقدار', { min: 60, max: 200 }),
    step: number(1, 'اندازهٔ هر قدم', { min: 1, max: 25 }),
    range: toggle(false, 'دو دستگیره، برای بازه'),
    orientation: choice('horizontal', ['horizontal', 'vertical'], 'جهت'),
    disabled: toggle(false, 'غیرفعال'),
  },
  ({ range, ...props }) => (
    <Slider
      key={String(range)}
      className="max-w-sm data-[orientation=vertical]:h-48"
      defaultValue={range ? [60, 80] : 60}
      getAriaLabel={(index) => (range ? ['از', 'تا'][index]! : 'شعاع ارسال')}
      {...props}
    />
  ),
)
