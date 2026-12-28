import { Button } from '@bonyad/ui/button'
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from '@bonyad/ui/color-picker'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@bonyad/ui/field'
import { Popover, PopoverContent, PopoverTrigger } from '@bonyad/ui/popover'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

const meta = {
  title: 'Bonyad/Color Picker',
  component: ColorPicker,
  decorators: [(Story) => <div className="w-80 p-6">{Story()}</div>],
} satisfies Meta<typeof ColorPicker>

export default meta
type Story = StoryObj<typeof meta>

const LABEL_COLORS = [
  ['#ef4444', 'قرمز'],
  ['#f59e0b', 'نارنجی'],
  ['#22c55e', 'سبز'],
  ['#0ea5e9', 'آبی'],
  ['#8b5cf6', 'بنفش'],
  ['#64748b', 'خاکستری'],
]

function LabelColors() {
  return (
    <ColorPickerSwatches>
      {LABEL_COLORS.map(([value, name]) => (
        <ColorPickerSwatchItem key={value} value={value} aria-label={name} />
      ))}
    </ColorPickerSwatches>
  )
}

function ColorPickerStates() {
  const [brand, setBrand] = useState('#0ea5e9')
  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="brand-color">رنگ برند</FieldLabel>
        <ColorPicker id="brand-color" value={brand} onValueChange={setBrand} />
        <FieldDescription dir="ltr" className="text-end">
          value: {brand}
        </FieldDescription>
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="text-color">رنگ نوشته</FieldLabel>
        <ColorPicker id="text-color" aria-invalid defaultValue="#fde68a">
          <div className="flex items-center gap-2">
            <ColorPickerSwatch />
            <ColorPickerInput />
          </div>
        </ColorPicker>
        <FieldError>این رنگ روی زمینهٔ سفید خوانا نیست.</FieldError>
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="locked-color">رنگ قالب</FieldLabel>
        <ColorPicker id="locked-color" disabled defaultValue="#22c55e" />
      </Field>
    </FieldGroup>
  )
}

export const AllStates: Story = { render: () => <ColorPickerStates /> }

/** Transparency, ready colors and the eyedropper (only in browsers that have one). */
export const WithTransparencyAndPresets: Story = {
  render: () => (
    <ColorPicker aria-label="رنگ بنر" defaultValue="#8b5cf6b3">
      <ColorPickerArea />
      <ColorPickerSlider channel="hue" />
      <ColorPickerSlider channel="alpha" />
      <div className="flex items-center gap-2">
        <ColorPickerSwatch />
        <ColorPickerInput />
        <ColorPickerEyeDropper />
      </div>
      <LabelColors />
    </ColorPicker>
  ),
}

/** In a button: a popover, and a drawer on a phone. */
export const InPopover: Story = {
  render: () => (
    <ColorPicker aria-label="رنگ دسته" defaultValue="#22c55e">
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>
          <ColorPickerSwatch aria-hidden="true" className="size-5 rounded-sm" />
          رنگ دسته
        </PopoverTrigger>
        <PopoverContent aria-label="رنگ دسته" className="gap-3">
          <ColorPickerArea />
          <ColorPickerSlider channel="hue" />
          <ColorPickerInput />
          <LabelColors />
        </PopoverContent>
      </Popover>
    </ColorPicker>
  ),
}
