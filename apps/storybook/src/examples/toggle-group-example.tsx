import * as React from "react"

import {
  Example,
  ExampleWrapper,
} from "./example"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@bonyad/ui/field"
import { Input } from "@bonyad/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@bonyad/ui/select"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@bonyad/ui/toggle-group"
import { IconBold, IconItalic, IconUnderline, IconStar, IconHeart, IconBookmark, IconArrowDown, IconArrowUp, IconTrendingUp } from "@tabler/icons-react"

export default function ToggleGroupExample() {
  return (
    <ExampleWrapper>
      <ToggleGroupBasic />
      <ToggleGroupOutline />
      <ToggleGroupOutlineWithIcons />
      <ToggleGroupSizes />
      <ToggleGroupSpacing />
      <ToggleGroupWithIcons />
      <ToggleGroupFilter />
      <ToggleGroupDateRange />
      <ToggleGroupSort />
      <ToggleGroupWithInputAndSelect />
      <ToggleGroupVertical />
      <ToggleGroupVerticalOutline />
      <ToggleGroupVerticalOutlineWithIcons />
      <ToggleGroupVerticalWithSpacing />
      <ToggleGroupFontWeightSelector />
    </ExampleWrapper>
  )
}

function ToggleGroupBasic() {
  return (
    <Example title="پایه">
      <ToggleGroup multiple spacing={1}>
        <ToggleGroupItem value="bold" aria-label="پررنگ">
          <IconBold
          />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="مورب">
          <IconItalic
          />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="زیرخط">
          <IconUnderline
          />
        </ToggleGroupItem>
      </ToggleGroup>
    </Example>
  )
}

function ToggleGroupOutline() {
  return (
    <Example title="خطی">
      <ToggleGroup variant="outline" defaultValue={["all"]}>
        <ToggleGroupItem value="all" aria-label="تغییر وضعیت همه">
          همه
        </ToggleGroupItem>
        <ToggleGroupItem value="missed" aria-label="تغییر وضعیت ازدست‌رفته">
          ازدست‌رفته
        </ToggleGroupItem>
      </ToggleGroup>
    </Example>
  )
}

function ToggleGroupOutlineWithIcons() {
  return (
    <Example title="Outline با آیکن">
      <ToggleGroup variant="outline" multiple size="sm">
        <ToggleGroupItem value="bold" aria-label="پررنگ">
          <IconBold
          />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="مورب">
          <IconItalic
          />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="زیرخط">
          <IconUnderline
          />
        </ToggleGroupItem>
      </ToggleGroup>
    </Example>
  )
}

function ToggleGroupSizes() {
  return (
    <Example title="اندازه‌ها">
      <div className="flex flex-col gap-4">
        <ToggleGroup size="sm" defaultValue={["top"]} variant="outline">
          <ToggleGroupItem value="top" aria-label="بالا">
            بالا
          </ToggleGroupItem>
          <ToggleGroupItem value="bottom" aria-label="پایین">
            پایین
          </ToggleGroupItem>
          <ToggleGroupItem value="left" aria-label="چپ">
            چپ
          </ToggleGroupItem>
          <ToggleGroupItem value="right" aria-label="راست">
            راست
          </ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup defaultValue={["top"]} variant="outline">
          <ToggleGroupItem value="top" aria-label="بالا">
            بالا
          </ToggleGroupItem>
          <ToggleGroupItem value="bottom" aria-label="پایین">
            پایین
          </ToggleGroupItem>
          <ToggleGroupItem value="left" aria-label="چپ">
            چپ
          </ToggleGroupItem>
          <ToggleGroupItem value="right" aria-label="راست">
            راست
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </Example>
  )
}

function ToggleGroupSpacing() {
  return (
    <Example title="با فاصله">
      <ToggleGroup size="sm" defaultValue={["top"]} spacing={2}>
        <ToggleGroupItem value="top" aria-label="بالا">
          بالا
        </ToggleGroupItem>
        <ToggleGroupItem value="bottom" aria-label="پایین">
          پایین
        </ToggleGroupItem>
        <ToggleGroupItem value="left" aria-label="چپ">
          چپ
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="راست">
          راست
        </ToggleGroupItem>
      </ToggleGroup>
    </Example>
  )
}

function ToggleGroupWithIcons() {
  return (
    <Example title="با آیکن‌ها">
      <ToggleGroup multiple variant="outline" spacing={2} size="sm">
        <ToggleGroupItem
          value="star"
          aria-label="ستاره"
          className="aria-pressed:bg-transparent aria-pressed:*:[svg]:fill-foreground aria-pressed:*:[svg]:stroke-foreground"
        >
          <IconStar
          />
          ستاره
        </ToggleGroupItem>
        <ToggleGroupItem
          value="heart"
          aria-label="قلب"
          className="aria-pressed:bg-transparent aria-pressed:*:[svg]:fill-foreground aria-pressed:*:[svg]:stroke-foreground"
        >
          <IconHeart
          />
          قلب
        </ToggleGroupItem>
        <ToggleGroupItem
          value="bookmark"
          aria-label="نشانک"
          className="aria-pressed:bg-transparent aria-pressed:*:[svg]:fill-foreground aria-pressed:*:[svg]:stroke-foreground"
        >
          <IconBookmark
          />
          نشانک
        </ToggleGroupItem>
      </ToggleGroup>
    </Example>
  )
}

function ToggleGroupFilter() {
  return (
    <Example title="فیلتر">
      <ToggleGroup defaultValue={["all"]} variant="outline" size="sm">
        <ToggleGroupItem value="all" aria-label="همه">
          همه
        </ToggleGroupItem>
        <ToggleGroupItem value="active" aria-label="فعال">
          فعال
        </ToggleGroupItem>
        <ToggleGroupItem value="completed" aria-label="انجام‌شده">
          انجام‌شده
        </ToggleGroupItem>
        <ToggleGroupItem value="archived" aria-label="بایگانی‌شده">
          بایگانی‌شده
        </ToggleGroupItem>
      </ToggleGroup>
    </Example>
  )
}

function ToggleGroupDateRange() {
  return (
    <Example title="بازهٔ تاریخ">
      <ToggleGroup
        defaultValue={["today"]}
        variant="outline"
        size="sm"
        spacing={2}
      >
        <ToggleGroupItem value="today" aria-label="امروز">
          امروز
        </ToggleGroupItem>
        <ToggleGroupItem value="week" aria-label="این هفته">
          این هفته
        </ToggleGroupItem>
        <ToggleGroupItem value="month" aria-label="این ماه">
          این ماه
        </ToggleGroupItem>
        <ToggleGroupItem value="year" aria-label="امسال">
          امسال
        </ToggleGroupItem>
      </ToggleGroup>
    </Example>
  )
}

function ToggleGroupSort() {
  return (
    <Example title="مرتب‌سازی">
      <ToggleGroup defaultValue={["newest"]} variant="outline" size="sm">
        <ToggleGroupItem value="newest" aria-label="جدیدترین">
          <IconArrowDown
          />
          جدیدترین
        </ToggleGroupItem>
        <ToggleGroupItem value="oldest" aria-label="قدیمی‌ترین">
          <IconArrowUp
          />
          قدیمی‌ترین
        </ToggleGroupItem>
        <ToggleGroupItem value="popular" aria-label="محبوب">
          <IconTrendingUp
          />
          محبوب
        </ToggleGroupItem>
      </ToggleGroup>
    </Example>
  )
}

function ToggleGroupWithInputAndSelect() {
  const items = [
    { label: "همه", value: "all" },
    { label: "فعال", value: "active" },
    { label: "بایگانی‌شده", value: "archived" },
  ]
  return (
    <Example title="با Input و Select">
      <div className="flex items-center gap-2">
        <Input type="search" placeholder="جستجو..." className="flex-1" />
        <Select items={items} defaultValue={items[0].value}>
          <SelectTrigger aria-label="وضعیت" className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {items.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <ToggleGroup defaultValue={["grid"]} variant="outline">
          <ToggleGroupItem value="grid" aria-label="نمای شبکه‌ای">
            شبکه
          </ToggleGroupItem>
          <ToggleGroupItem value="list" aria-label="نمای فهرستی">
            فهرست
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </Example>
  )
}

function ToggleGroupVertical() {
  return (
    <Example title="عمودی">
      <ToggleGroup multiple orientation="vertical" spacing={1}>
        <ToggleGroupItem value="bold" aria-label="پررنگ">
          <IconBold
          />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="مورب">
          <IconItalic
          />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="زیرخط">
          <IconUnderline
          />
        </ToggleGroupItem>
      </ToggleGroup>
    </Example>
  )
}

function ToggleGroupVerticalOutline() {
  return (
    <Example title="عمودی Outline">
      <ToggleGroup
        variant="outline"
        defaultValue={["all"]}
        orientation="vertical"
        size="sm"
      >
        <ToggleGroupItem value="all" aria-label="تغییر وضعیت همه">
          همه
        </ToggleGroupItem>
        <ToggleGroupItem value="active" aria-label="تغییر وضعیت فعال">
          فعال
        </ToggleGroupItem>
        <ToggleGroupItem value="completed" aria-label="تغییر وضعیت انجام‌شده">
          انجام‌شده
        </ToggleGroupItem>
        <ToggleGroupItem value="archived" aria-label="تغییر وضعیت بایگانی‌شده">
          بایگانی‌شده
        </ToggleGroupItem>
      </ToggleGroup>
    </Example>
  )
}

function ToggleGroupVerticalOutlineWithIcons() {
  return (
    <Example title="عمودی Outline با آیکن">
      <ToggleGroup variant="outline" multiple orientation="vertical" size="sm">
        <ToggleGroupItem value="bold" aria-label="پررنگ">
          <IconBold
          />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="مورب">
          <IconItalic
          />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="زیرخط">
          <IconUnderline
          />
        </ToggleGroupItem>
      </ToggleGroup>
    </Example>
  )
}

function ToggleGroupFontWeightSelector() {
  const [fontWeight, setFontWeight] = React.useState("normal")
  return (
    <Example title="انتخاب وزن قلم">
      <Field>
        <FieldLabel>وزن قلم</FieldLabel>
        <ToggleGroup
          value={[fontWeight]}
          onValueChange={(value) => setFontWeight(value[0])}
          variant="outline"
          spacing={2}
          size="lg"
        >
          <ToggleGroupItem
            value="light"
            aria-label="روشن"
            className="flex size-16 flex-col items-center justify-center rounded-xl"
          >
            <span className="text-2xl leading-none font-light">Aa</span>
            <span className="text-xs text-muted-foreground">روشن</span>
          </ToggleGroupItem>
          <ToggleGroupItem
            value="normal"
            aria-label="معمولی"
            className="flex size-16 flex-col items-center justify-center rounded-xl"
          >
            <span className="text-2xl leading-none font-normal">Aa</span>
            <span className="text-xs text-muted-foreground">معمولی</span>
          </ToggleGroupItem>
          <ToggleGroupItem
            value="medium"
            aria-label="متوسط"
            className="flex size-16 flex-col items-center justify-center rounded-xl"
          >
            <span className="text-2xl leading-none font-medium">Aa</span>
            <span className="text-xs text-muted-foreground">متوسط</span>
          </ToggleGroupItem>
          <ToggleGroupItem
            value="bold"
            aria-label="پررنگ"
            className="flex size-16 flex-col items-center justify-center rounded-xl"
          >
            <span className="text-2xl leading-none font-bold">Aa</span>
            <span className="text-xs text-muted-foreground">پررنگ</span>
          </ToggleGroupItem>
        </ToggleGroup>
        <FieldDescription>
          استفاده{" "}
          <code className="rounded-md bg-muted px-1 py-0.5 font-mono">
            font-{fontWeight}
          </code>{" "}
          تا وزن قلم تنظیم شود.
        </FieldDescription>
      </Field>
    </Example>
  )
}

function ToggleGroupVerticalWithSpacing() {
  return (
    <Example title="عمودی با فاصله">
      <ToggleGroup
        size="sm"
        defaultValue={["top"]}
        orientation="vertical"
        spacing={1}
      >
        <ToggleGroupItem value="top" aria-label="بالا">
          بالا
        </ToggleGroupItem>
        <ToggleGroupItem value="bottom" aria-label="پایین">
          پایین
        </ToggleGroupItem>
        <ToggleGroupItem value="left" aria-label="چپ">
          چپ
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="راست">
          راست
        </ToggleGroupItem>
      </ToggleGroup>
    </Example>
  )
}
