import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from '@bonyad/ui/color-picker'

export default function ColorPickerPresets() {
  return (
    <ColorPicker
      aria-label="رنگ بنر"
      defaultValue="#8b5cf6b3"
      className="max-w-64"
    >
      <ColorPickerArea />
      <ColorPickerSlider channel="hue" />
      <ColorPickerSlider channel="alpha" />
      <ColorPickerInput />
      <ColorPickerSwatches>
        <ColorPickerSwatchItem value="#ef4444" aria-label="قرمز" />
        <ColorPickerSwatchItem value="#22c55e" aria-label="سبز" />
        <ColorPickerSwatchItem value="#0ea5e9" aria-label="آبی" />
        <ColorPickerSwatchItem value="#8b5cf6" aria-label="بنفش" />
      </ColorPickerSwatches>
    </ColorPicker>
  )
}
