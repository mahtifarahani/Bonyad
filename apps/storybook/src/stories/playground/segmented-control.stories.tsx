import {
  SegmentedControl,
  SegmentedControlItem,
} from '@bonyad/ui/segmented-control'
import type { Meta } from '@storybook/react-vite'

import {
  FIELD,
  FormField,
  choice,
  playground,
  text,
  toggle,
} from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'Bonyad/Segmented Control',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    ...FIELD,
    label: text('دورهٔ تسویه', 'عنوان بالای فیلد'),
    size: choice('default', ['sm', 'default'], 'اندازه'),
    orientation: choice('horizontal', ['horizontal', 'vertical'], 'چیدمان'),
    readOnly: toggle(false, 'فقط خواندنی'),
  },
  ({ label, description, disabled, invalid, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
      group
    >
      <SegmentedControl
        aria-labelledby="label"
        defaultValue="week"
        disabled={disabled}
        aria-invalid={invalid}
        {...props}
      >
        <SegmentedControlItem value="day">روزانه</SegmentedControlItem>
        <SegmentedControlItem value="week">هفتگی</SegmentedControlItem>
        <SegmentedControlItem value="month">ماهانه</SegmentedControlItem>
      </SegmentedControl>
    </FormField>
  ),
)
