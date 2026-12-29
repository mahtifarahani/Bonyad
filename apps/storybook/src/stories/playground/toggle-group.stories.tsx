import { ToggleGroup, ToggleGroupItem } from '@bonyad/ui/toggle-group'
import type { Meta } from '@storybook/react-vite'

import { choice, number, playground, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'UI/Toggle Group',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    multiple: toggle(false, 'انتخاب چند مورد با هم'),
    variant: choice('outline', ['default', 'outline'], 'شکل'),
    size: choice('default', ['sm', 'default', 'lg'], 'اندازه'),
    spacing: number(2, 'فاصلهٔ آیتم‌ها؛ صفر یعنی چسبیده', { min: 0, max: 6 }),
    orientation: choice('horizontal', ['horizontal', 'vertical'], 'چیدمان'),
    disabled: toggle(false, 'غیرفعال'),
  },
  (props) => (
    <ToggleGroup
      key={String(props.multiple)}
      aria-label="نمایش"
      defaultValue={['list']}
      {...props}
    >
      <ToggleGroupItem value="list">فهرست</ToggleGroupItem>
      <ToggleGroupItem value="grid">کارت</ToggleGroupItem>
      <ToggleGroupItem value="map">نقشه</ToggleGroupItem>
    </ToggleGroup>
  ),
)
