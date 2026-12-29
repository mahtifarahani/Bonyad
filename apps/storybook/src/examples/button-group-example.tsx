import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button } from "@bonyad/ui/button"
import {
  ButtonGroup,
  ButtonGroupText,
} from "@bonyad/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@bonyad/ui/dropdown-menu"
import { Field, FieldGroup } from "@bonyad/ui/field"
import { Input } from "@bonyad/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@bonyad/ui/input-group"
import { Label } from "@bonyad/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@bonyad/ui/select"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@bonyad/ui/tooltip"
import { IconChevronDown, IconVolume, IconCheck, IconAlertTriangle, IconUserX, IconShare, IconCopy, IconTrash, IconArrowRight, IconFlipHorizontal, IconFlipVertical, IconRotateClockwise2, IconSearch, IconMinus, IconPlus, IconBell, IconHeadphones, IconArrowLeft } from "@tabler/icons-react"

export default function ButtonGroupExample() {
  return (
    <ExampleWrapper>
      <ButtonGroupBasic />
      <ButtonGroupWithInput />
      <ButtonGroupWithText />
      <ButtonGroupWithDropdown />
      <ButtonGroupWithSelect />
      <ButtonGroupWithIcons />
      <ButtonGroupWithInputGroup />
      <ButtonGroupWithFields />
      <ButtonGroupWithLike />
      <ButtonGroupWithSelectAndInput />
      <ButtonGroupNested />
      <ButtonGroupPagination />
      <ButtonGroupPaginationSplit />
      <ButtonGroupNavigation />
      <ButtonGroupTextAlignment />
      <ButtonGroupVertical />
      <ButtonGroupVerticalNested />
    </ExampleWrapper>
  )
}

function ButtonGroupBasic() {
  return (
    <Example title="پایه">
      <div className="flex flex-col gap-4">
        <ButtonGroup>
          <Button variant="outline">دکمه</Button>
          <Button variant="outline">دکمهٔ دیگر</Button>
        </ButtonGroup>
      </div>
    </Example>
  )
}

function ButtonGroupWithInput() {
  return (
    <Example title="با Input">
      <div className="flex flex-col gap-4">
        <ButtonGroup>
          <Button variant="outline">دکمه</Button>
          <Input placeholder="چیزی اینجا بنویسید..." />
        </ButtonGroup>
        <ButtonGroup>
          <Input placeholder="چیزی اینجا بنویسید..." />
          <Button variant="outline">دکمه</Button>
        </ButtonGroup>
      </div>
    </Example>
  )
}

function ButtonGroupWithText() {
  return (
    <Example title="با متن">
      <div className="flex flex-col gap-4">
        <ButtonGroup>
          <ButtonGroupText>متن</ButtonGroupText>
          <Button variant="outline">دکمهٔ دیگر</Button>
        </ButtonGroup>
        <ButtonGroup>
          <ButtonGroupText render={<Label htmlFor="input-text" />}>
            اندازهٔ GPU
          </ButtonGroupText>
          <Input
            id="input-text"
            placeholder="چیزی اینجا بنویسید..."
            className="style-luma:border-border"
          />
        </ButtonGroup>
      </div>
    </Example>
  )
}

function ButtonGroupWithDropdown() {
  return (
    <Example title="با فهرست کشویی">
      <div className="flex flex-col gap-4">
        <ButtonGroup>
          <Button variant="outline">به‌روزرسانی</Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="گزینه‌های بیشتر"
              render={<Button variant="outline" size="icon" />}
            >
              <IconChevronDown
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>غیرفعال کردن</DropdownMenuItem>
              <DropdownMenuItem variant="destructive">
                حذف نصب
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>
        <ButtonGroup>
          <Button variant="outline">دنبال کردن</Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="گزینه‌های بیشتر"
              render={<Button variant="outline" size="icon" />}
            >
              <IconChevronDown
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-50">
              <DropdownMenuGroup>
                <DropdownMenuItem>
                  <IconVolume
                  />
                  بی‌صدا کردن گفتگو
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <IconCheck
                  />
                  علامت‌گذاری به‌عنوان خوانده‌شده
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <IconAlertTriangle
                  />
                  گزارش گفتگو
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <IconUserX
                  />
                  مسدود کردن کاربر
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <IconShare
                  />
                  اشتراک‌گذاری گفتگو
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <IconCopy
                  />
                  کپی گفتگو
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem variant="destructive">
                  <IconTrash
                  />
                  حذف گفتگو
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>
      </div>
    </Example>
  )
}

const currencyItems = [
  { label: "$", value: "$" },
  { label: "€", value: "€" },
  { label: "£", value: "£" },
]

function ButtonGroupWithSelect() {
  return (
    <Example title="با Select">
      <Field>
        <Label htmlFor="amount">مبلغ</Label>
        <ButtonGroup>
          <Select items={currencyItems} defaultValue={currencyItems[0].value}>
            <SelectTrigger aria-label="واحد پول">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {currencyItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Input id="amount" placeholder="مبلغ ارسالی را وارد کنید" />
          <Button aria-label="ارسال" variant="outline">
            <IconArrowRight className="rtl:rotate-180" />
          </Button>
        </ButtonGroup>
      </Field>
    </Example>
  )
}

function ButtonGroupWithIcons() {
  return (
    <Example title="با آیکن‌ها">
      <div className="flex flex-col gap-4">
        <ButtonGroup>
          <Button aria-label="قرینهٔ افقی" variant="outline">
            <IconFlipHorizontal
            />
          </Button>
          <Button aria-label="قرینهٔ عمودی" variant="outline">
            <IconFlipVertical
            />
          </Button>
          <Button aria-label="چرخش" variant="outline">
            <IconRotateClockwise2
            />
          </Button>
        </ButtonGroup>
      </div>
    </Example>
  )
}

function ButtonGroupWithInputGroup() {
  return (
    <Example title="با Input Group">
      <div className="flex flex-col gap-4">
        <InputGroup>
          <InputGroupInput placeholder="برای جستجو بنویسید..." />
          <InputGroupAddon
            align="inline-start"
            className="text-muted-foreground"
          >
            <IconSearch
            />
          </InputGroupAddon>
        </InputGroup>
      </div>
    </Example>
  )
}

function ButtonGroupWithFields() {
  return (
    <Example title="با فیلدها">
      <FieldGroup className="grid grid-cols-3 gap-4">
        <Field className="col-span-2">
          <Label htmlFor="width">پهنا</Label>
          <ButtonGroup>
            <InputGroup>
              <InputGroupInput id="width" />
              <InputGroupAddon className="text-muted-foreground">
                W
              </InputGroupAddon>
              <InputGroupAddon
                align="inline-end"
                className="text-muted-foreground"
              >
                px
              </InputGroupAddon>
            </InputGroup>
            <Button aria-label="کم کردن" variant="outline" size="icon">
              <IconMinus
              />
            </Button>
            <Button aria-label="زیاد کردن" variant="outline" size="icon">
              <IconPlus
              />
            </Button>
          </ButtonGroup>
        </Field>
      </FieldGroup>
    </Example>
  )
}

function ButtonGroupWithLike() {
  return (
    <Example title="با پسند">
      <ButtonGroup>
        <Button variant="outline">
          <IconBell data-icon="inline-start" />{" "}
          پسندیدن
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="w-12"
          render={<span />}
        >
          ۱٫۲ هزار
        </Button>
      </ButtonGroup>
    </Example>
  )
}

const durationItems = [
  { label: "ساعت‌ها", value: "hours" },
  { label: "روزها", value: "days" },
  { label: "هفته‌ها", value: "weeks" },
]

function ButtonGroupWithSelectAndInput() {
  return (
    <Example title="با Select و Input">
      <ButtonGroup>
        <Select items={durationItems} defaultValue={durationItems[0].value}>
          <SelectTrigger aria-label="واحد مدت" id="duration">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="start">
            <SelectGroup>
              {durationItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Input aria-label="مدت" />
      </ButtonGroup>
    </Example>
  )
}

function ButtonGroupNested() {
  return (
    <Example title="تودرتو">
      <ButtonGroup>
        <ButtonGroup>
          <Button aria-label="افزودن" variant="outline" size="icon">
            <IconPlus
            />
          </Button>
        </ButtonGroup>
        <ButtonGroup>
          <InputGroup>
            <InputGroupInput placeholder="پیامی بفرستید..." />
            <Tooltip>
              <TooltipTrigger render={<InputGroupAddon align="inline-end" />}>
                <IconHeadphones
                />
              </TooltipTrigger>
              <TooltipContent>حالت صوتی</TooltipContent>
            </Tooltip>
          </InputGroup>
        </ButtonGroup>
      </ButtonGroup>
    </Example>
  )
}

function ButtonGroupPagination() {
  return (
    <Example title="Pagination">
      <ButtonGroup>
        <Button variant="outline" size="sm">
          <IconArrowLeft data-icon="inline-start" className="rtl:rotate-180" />
          قبلی
        </Button>
        <Button variant="outline" size="sm">
          ۱
        </Button>
        <Button variant="outline" size="sm">
          ۲
        </Button>
        <Button variant="outline" size="sm">
          ۳
        </Button>
        <Button variant="outline" size="sm">
          ۴
        </Button>
        <Button variant="outline" size="sm">
          ۵
        </Button>
        <Button variant="outline" size="sm">
          بعدی
          <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </Button>
      </ButtonGroup>
    </Example>
  )
}

function ButtonGroupPaginationSplit() {
  return (
    <Example title="Pagination جداشده">
      <ButtonGroup>
        <ButtonGroup>
          <Button variant="outline" size="sm">
            ۱
          </Button>
          <Button variant="outline" size="sm">
            ۲
          </Button>
          <Button variant="outline" size="sm">
            ۳
          </Button>
          <Button variant="outline" size="sm">
            ۴
          </Button>
          <Button variant="outline" size="sm">
            ۵
          </Button>
        </ButtonGroup>
        <ButtonGroup>
          <Button aria-label="قبلی" variant="outline" size="icon-xs">
            <IconArrowLeft className="rtl:rotate-180" />
          </Button>
          <Button aria-label="بعدی" variant="outline" size="icon-xs">
            <IconArrowRight className="rtl:rotate-180" />
          </Button>
        </ButtonGroup>
      </ButtonGroup>
    </Example>
  )
}

function ButtonGroupNavigation() {
  return (
    <Example title="ناوبری">
      <ButtonGroup>
        <ButtonGroup>
          <Button aria-label="قبلی" variant="outline">
            <IconArrowLeft className="rtl:rotate-180" />
          </Button>
          <Button aria-label="بعدی" variant="outline">
            <IconArrowRight className="rtl:rotate-180" />
          </Button>
        </ButtonGroup>
        <ButtonGroup aria-label="دکمهٔ ناوبری تکی">
          <Button aria-label="بازگشت" variant="outline" size="icon">
            <IconArrowLeft className="rtl:rotate-180" />
          </Button>
        </ButtonGroup>
      </ButtonGroup>
    </Example>
  )
}

function ButtonGroupTextAlignment() {
  return (
    <Example title="چینش متن">
      <Field>
        <Label id="alignment-label">چینش متن</Label>
        <ButtonGroup aria-labelledby="alignment-label">
          <Button variant="outline" size="sm">
            چپ
          </Button>
          <Button variant="outline" size="sm">
            وسط
          </Button>
          <Button variant="outline" size="sm">
            راست
          </Button>
          <Button variant="outline" size="sm">
            هم‌تراز
          </Button>
        </ButtonGroup>
      </Field>
    </Example>
  )
}

function ButtonGroupVertical() {
  return (
    <Example title="عمودی">
      <div className="flex gap-6">
        <ButtonGroup
          orientation="vertical"
          aria-label="کنترل‌های رسانه"
          className="h-fit"
        >
          <Button aria-label="زیاد کردن" variant="outline" size="icon">
            <IconPlus
            />
          </Button>
          <Button aria-label="کم کردن" variant="outline" size="icon">
            <IconMinus
            />
          </Button>
        </ButtonGroup>
      </div>
    </Example>
  )
}

function ButtonGroupVerticalNested() {
  return (
    <Example title="عمودی تودرتو">
      <ButtonGroup orientation="vertical" aria-label="جعبه‌ابزار طراحی">
        <ButtonGroup orientation="vertical">
          <Button aria-label="جستجو" variant="outline" size="icon">
            <IconSearch
            />
          </Button>
          <Button aria-label="کپی" variant="outline" size="icon">
            <IconCopy
            />
          </Button>
          <Button aria-label="اشتراک‌گذاری" variant="outline" size="icon">
            <IconShare
            />
          </Button>
        </ButtonGroup>
        <ButtonGroup orientation="vertical">
          <Button aria-label="قرینهٔ افقی" variant="outline" size="icon">
            <IconFlipHorizontal
            />
          </Button>
          <Button aria-label="قرینهٔ عمودی" variant="outline" size="icon">
            <IconFlipVertical
            />
          </Button>
          <Button aria-label="چرخش" variant="outline" size="icon">
            <IconRotateClockwise2
            />
          </Button>
        </ButtonGroup>
        <ButtonGroup>
          <Button aria-label="حذف" variant="outline" size="icon">
            <IconTrash
            />
          </Button>
        </ButtonGroup>
      </ButtonGroup>
    </Example>
  )
}
