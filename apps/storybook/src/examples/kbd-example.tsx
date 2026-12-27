import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button } from "@bonyad/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@bonyad/ui/input-group"
import { Kbd, KbdGroup } from "@bonyad/ui/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@bonyad/ui/tooltip"
import { IconCircleDashed, IconArrowLeft, IconArrowRight, IconDeviceFloppy } from "@tabler/icons-react"

export default function KbdExample() {
  return (
    <ExampleWrapper>
      <KbdBasic />
      <KbdModifierKeys />
      <KbdGroupExample />
      <KbdArrowKeys />
      <KbdWithIcons />
      <KbdWithIconsAndText />
      <KbdInInputGroup />
      <KbdInTooltip />
      <KbdWithSamp />
    </ExampleWrapper>
  )
}

function KbdBasic() {
  return (
    <Example title="پایه">
      <div className="flex items-center gap-2">
        <Kbd>Ctrl</Kbd>
        <Kbd>⌘K</Kbd>
        <Kbd>Ctrl + B</Kbd>
      </div>
    </Example>
  )
}

function KbdModifierKeys() {
  return (
    <Example title="کلیدهای تغییردهنده">
      <div className="flex items-center gap-2">
        <Kbd>⌘</Kbd>
        <Kbd>C</Kbd>
      </div>
    </Example>
  )
}

function KbdGroupExample() {
  return (
    <Example title="KbdGroup">
      <KbdGroup>
        <Kbd>Ctrl</Kbd>
        <Kbd>Shift</Kbd>
        <Kbd>P</Kbd>
      </KbdGroup>
    </Example>
  )
}

function KbdArrowKeys() {
  return (
    <Example title="کلیدهای جهت‌نما">
      <div className="flex items-center gap-2">
        <Kbd>↑</Kbd>
        <Kbd>↓</Kbd>
        <Kbd>←</Kbd>
        <Kbd>→</Kbd>
      </div>
    </Example>
  )
}

function KbdWithIcons() {
  return (
    <Example title="با آیکن‌ها">
      <KbdGroup>
        <Kbd>
          <IconCircleDashed
          />
        </Kbd>
        <Kbd>
          <IconArrowLeft
          />
        </Kbd>
        <Kbd>
          <IconArrowRight
          />
        </Kbd>
      </KbdGroup>
    </Example>
  )
}

function KbdWithIconsAndText() {
  return (
    <Example title="با آیکن و متن">
      <KbdGroup>
        <Kbd>
          <IconArrowLeft
          />
          چپ
        </Kbd>
        <Kbd>
          <IconCircleDashed
          />
          صدا فعال
        </Kbd>
      </KbdGroup>
    </Example>
  )
}

function KbdInInputGroup() {
  return (
    <Example title="InputGroup">
      <InputGroup>
        <InputGroupInput aria-label="جستجو" />
        <InputGroupAddon>
          <Kbd>فاصله</Kbd>
        </InputGroupAddon>
      </InputGroup>
    </Example>
  )
}

function KbdInTooltip() {
  return (
    <Example title="Tooltip">
      <Tooltip>
        <TooltipTrigger render={<Button size="icon-sm" variant="outline" />}>
          <IconDeviceFloppy
          />
        </TooltipTrigger>
        <TooltipContent className="pe-1.5">
          <div className="flex items-center gap-2">
            ذخیرهٔ تغییرات <Kbd>S</Kbd>
          </div>
        </TooltipContent>
      </Tooltip>
    </Example>
  )
}

function KbdWithSamp() {
  return (
    <Example title="With samp">
      <Kbd>
        <samp>فایل</samp>
      </Kbd>
    </Example>
  )
}
