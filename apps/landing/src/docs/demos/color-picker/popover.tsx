import { Button } from '@bonyad/ui/button'
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSwatch,
} from '@bonyad/ui/color-picker'
import { Popover, PopoverContent, PopoverTrigger } from '@bonyad/ui/popover'

export default function ColorPickerPopover() {
  return (
    <ColorPicker
      aria-label="Category color"
      defaultValue="#22c55e"
      className="w-auto"
    >
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>
          <ColorPickerSwatch aria-hidden="true" className="size-5 rounded-sm" />
          Category color
        </PopoverTrigger>
        <PopoverContent aria-label="Category color" className="gap-3">
          <ColorPickerArea />
          <ColorPickerSlider channel="hue" />
          <ColorPickerInput />
        </PopoverContent>
      </Popover>
    </ColorPicker>
  )
}
