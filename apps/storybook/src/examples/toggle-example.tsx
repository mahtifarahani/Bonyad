import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button } from "@bonyad/ui/button"
import { Toggle } from "@bonyad/ui/toggle"
import { IconBold, IconItalic, IconUnderline, IconBookmark } from "@tabler/icons-react"

export default function ToggleExample() {
  return (
    <ExampleWrapper>
      <ToggleBasic />
      <ToggleOutline />
      <ToggleSizes />
      <ToggleWithButtonText />
      <ToggleWithButtonIcon />
      <ToggleWithButtonIconText />
      <ToggleDisabled />
      <ToggleWithIcon />
    </ExampleWrapper>
  )
}

function ToggleBasic() {
  return (
    <Example title="پایه">
      <div className="flex flex-wrap items-center gap-2">
        <Toggle aria-label="پررنگ" defaultPressed>
          <IconBold
          />
        </Toggle>
        <Toggle aria-label="مورب">
          <IconItalic
          />
        </Toggle>
        <Toggle aria-label="زیرخط">
          <IconUnderline
          />
        </Toggle>
      </div>
    </Example>
  )
}

function ToggleOutline() {
  return (
    <Example title="خطی">
      <div className="flex flex-wrap items-center gap-2">
        <Toggle variant="outline" aria-label="مورب">
          <IconItalic
          />
          مورب
        </Toggle>
        <Toggle variant="outline" aria-label="پررنگ">
          <IconBold
          />
          پررنگ
        </Toggle>
      </div>
    </Example>
  )
}

function ToggleSizes() {
  return (
    <Example title="اندازه‌ها">
      <div className="flex flex-wrap items-center gap-2">
        <Toggle variant="outline" aria-label="کوچک" size="sm">
          کوچک
        </Toggle>
        <Toggle variant="outline" aria-label="Toggle default" size="default">
          Default
        </Toggle>
        <Toggle variant="outline" aria-label="بزرگ" size="lg">
          بزرگ
        </Toggle>
      </div>
    </Example>
  )
}

function ToggleWithButtonText() {
  return (
    <Example title="با متن دکمه">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline">
            دکمه
          </Button>
          <Toggle variant="outline" aria-label="Toggle کوچک" size="sm">
            Toggle
          </Toggle>
        </div>
        <div className="flex items-center gap-2">
          <Button size="default" variant="outline">
            دکمه
          </Button>
          <Toggle variant="outline" aria-label="Toggle default" size="default">
            Toggle
          </Toggle>
        </div>
        <div className="flex items-center gap-2">
          <Button size="lg" variant="outline">
            دکمه
          </Button>
          <Toggle variant="outline" aria-label="Toggle بزرگ" size="lg">
            Toggle
          </Toggle>
        </div>
      </div>
    </Example>
  )
}

function ToggleWithButtonIcon() {
  return (
    <Example title="با آیکن دکمه">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Button aria-label="پررنگ" variant="outline" size="icon-sm">
            <IconBold
            />
          </Button>
          <Toggle variant="outline" aria-label="آیکن کوچک" size="sm">
            <IconBold
            />
          </Toggle>
        </div>
        <div className="flex items-center gap-2">
          <Button aria-label="مورب" variant="outline" size="icon">
            <IconItalic
            />
          </Button>
          <Toggle
            variant="outline"
            aria-label="آیکن پیش‌فرض"
            size="default"
          >
            <IconItalic
            />
          </Toggle>
        </div>
        <div className="flex items-center gap-2">
          <Button aria-label="زیرخط" variant="outline" size="icon-lg">
            <IconUnderline
            />
          </Button>
          <Toggle variant="outline" aria-label="آیکن بزرگ" size="lg">
            <IconUnderline
            />
          </Toggle>
        </div>
      </div>
    </Example>
  )
}

function ToggleWithButtonIconText() {
  return (
    <Example title="با آیکن و متن دکمه">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline">
            <IconBold data-icon="inline-start" />
            دکمه
          </Button>
          <Toggle variant="outline" aria-label="Toggle آیکن و متن کوچک" size="sm">
            <IconBold
            />
            Toggle
          </Toggle>
        </div>
        <div className="flex items-center gap-2">
          <Button size="default" variant="outline">
            <IconItalic data-icon="inline-start" />
            دکمه
          </Button>
          <Toggle
            variant="outline"
            aria-label="Toggle آیکن و متن پیش‌فرض"
            size="default"
          >
            <IconItalic
            />
            Toggle
          </Toggle>
        </div>
        <div className="flex items-center gap-2">
          <Button size="lg" variant="outline">
            <IconUnderline data-icon="inline-start" />
            دکمه
          </Button>
          <Toggle variant="outline" aria-label="Toggle آیکن و متن بزرگ" size="lg">
            <IconUnderline
            />
            Toggle
          </Toggle>
        </div>
      </div>
    </Example>
  )
}

function ToggleDisabled() {
  return (
    <Example title="غیرفعال">
      <div className="flex flex-wrap items-center gap-2">
        <Toggle aria-label="غیرفعال" disabled>
          غیرفعال
        </Toggle>
        <Toggle variant="outline" aria-label="Outline غیرفعال" disabled>
          غیرفعال
        </Toggle>
      </div>
    </Example>
  )
}

function ToggleWithIcon() {
  return (
    <Example title="با آیکن">
      <div className="flex flex-wrap items-center gap-2">
        <Toggle aria-label="نشانک" defaultPressed>
          <IconBookmark className="group-data-[state=on]/toggle:fill-accent-foreground" />
        </Toggle>
        <Toggle variant="outline" aria-label="نشانک Outline">
          <IconBookmark className="group-data-[state=on]/toggle:fill-accent-foreground" />
          نشانک
        </Toggle>
      </div>
    </Example>
  )
}
