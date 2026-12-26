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
      aria-label="Banner color"
      defaultValue="#8b5cf6b3"
      className="max-w-64"
    >
      <ColorPickerArea />
      <ColorPickerSlider channel="hue" />
      <ColorPickerSlider channel="alpha" />
      <ColorPickerInput />
      <ColorPickerSwatches>
        <ColorPickerSwatchItem value="#ef4444" aria-label="Red" />
        <ColorPickerSwatchItem value="#22c55e" aria-label="Green" />
        <ColorPickerSwatchItem value="#0ea5e9" aria-label="Blue" />
        <ColorPickerSwatchItem value="#8b5cf6" aria-label="Purple" />
      </ColorPickerSwatches>
    </ColorPicker>
  )
}
