import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerInput,
  ColorPickerSlider,
} from '@bonyad/ui/color-picker'
import type { Meta } from '@storybook/react-vite'

import { FIELD, FormField, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'Bonyad/Color Picker',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    ...FIELD,
    label: text('رنگ برچسب', 'عنوان بالای فیلد'),
    readOnly: toggle(false, 'فقط خواندنی'),
  },
  ({ label, description, disabled, invalid, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <ColorPicker
        defaultValue="#21409c"
        disabled={disabled}
        aria-invalid={invalid}
        {...props}
      >
        <ColorPickerArea />
        <ColorPickerSlider channel="hue" />
        <ColorPickerInput id="field" />
      </ColorPicker>
    </FormField>
  ),
)
