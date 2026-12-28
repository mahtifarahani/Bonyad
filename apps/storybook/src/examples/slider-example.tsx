import * as React from "react"

import {
  Example,
  ExampleWrapper,
} from "./example"
import { Label } from "@bonyad/ui/label"
import { Slider } from "@bonyad/ui/slider"

export default function SliderExample() {
  return (
    <ExampleWrapper>
      <SliderBasic />
      <SliderRange />
      <SliderMultiple />
      <SliderVertical />
      <SliderControlled />
      <SliderDisabled />
    </ExampleWrapper>
  )
}

function SliderBasic() {
  return (
    <Example title="پایه">
      <Slider aria-label="بلندی صدا" defaultValue={50} max={100} step={1} />
    </Example>
  )
}

function SliderRange() {
  return (
    <Example title="بازه">
      <Slider getAriaLabel={(index) => (index === 0 ? "کمینه" : "بیشینه")} defaultValue={[25, 50]} max={100} step={5} />
    </Example>
  )
}

function SliderMultiple() {
  return (
    <Example title="چند دستگیره">
      <Slider getAriaLabel={(index) => ["قرمز", "سبز", "آبی"][index]} defaultValue={[10, 20, 70]} max={100} step={10} />
    </Example>
  )
}

function SliderVertical() {
  return (
    <Example title="عمودی">
      <div className="flex items-center gap-6">
        <Slider
          aria-label="بم"
          defaultValue={[50]}
          max={100}
          step={1}
          orientation="vertical"
          className="h-40"
        />
        <Slider
          aria-label="زیر"
          defaultValue={[25]}
          max={100}
          step={1}
          orientation="vertical"
          className="h-40"
        />
      </div>
    </Example>
  )
}

function SliderControlled() {
  const [value, setValue] = React.useState([0.3, 0.7])

  return (
    <Example title="کنترل‌شده">
      <div className="grid w-full gap-3">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="slider-demo-temperature">دما</Label>
          <span className="text-sm text-muted-foreground">
            {value.join(", ")}
          </span>
        </div>
        <Slider
          id="slider-demo-temperature"
          value={value}
          onValueChange={(value) => setValue(value as number[])}
          min={0}
          max={1}
          step={0.1}
        />
      </div>
    </Example>
  )
}

function SliderDisabled() {
  return (
    <Example title="غیرفعال">
      <Slider aria-label="بلندی صدا" defaultValue={[50]} max={100} step={1} disabled />
    </Example>
  )
}
