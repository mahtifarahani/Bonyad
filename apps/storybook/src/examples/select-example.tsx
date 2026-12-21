import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button } from "@bonyad/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@bonyad/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@bonyad/ui/field"
import { Input } from "@bonyad/ui/input"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@bonyad/ui/item"
import {
  NativeSelect,
  NativeSelectOption,
} from "@bonyad/ui/native-select"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@bonyad/ui/select"
import { IconChartLine, IconChartBar, IconChartPie } from "@tabler/icons-react"

export default function SelectExample() {
  return (
    <ExampleWrapper>
      <SelectBasic />
      <SelectSides />
      <SelectWithIcons />
      <SelectWithGroups />
      <SelectLargeList />
      <SelectMultiple />
      <SelectSizes />
      <SelectPlan />
      <SelectWithButton />
      <SelectItemAligned />
      <SelectWithField />
      <SelectInvalid />
      <SelectInline />
      <SelectDisabled />
      <SelectInDialog />
    </ExampleWrapper>
  )
}

function SelectBasic() {
  const items = [
    { label: "یک میوه انتخاب کنید", value: null },
    { label: "سیب", value: "apple" },
    { label: "موز", value: "banana" },
    { label: "بلوبری", value: "blueberry" },
    { label: "انگور", value: "grapes" },
    { label: "آناناس", value: "pineapple" },
  ]
  return (
    <Example title="پایه">
      <Select items={items}>
        <SelectTrigger>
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
    </Example>
  )
}

function SelectSides() {
  const items = [
    { label: "Select", value: null },
    { label: "سیب", value: "apple" },
    { label: "موز", value: "banana" },
    { label: "بلوبری", value: "blueberry" },
  ]
  return (
    <Example title="سمت‌ها" containerClassName="col-span-2">
      <div className="flex flex-wrap justify-center gap-2">
        {(
          [
            "inline-start",
            "left",
            "top",
            "bottom",
            "right",
            "inline-end",
          ] as const
        ).map((side) => (
          <Select key={side} items={items}>
            <SelectTrigger className="w-28 capitalize">
              <SelectValue placeholder={side.replace("-", " ")} />
            </SelectTrigger>
            <SelectContent side={side} alignItemWithTrigger={false}>
              <SelectGroup>
                {items.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        ))}
      </div>
    </Example>
  )
}

function SelectWithIcons() {
  const items = [
    {
      label: (
        <>
          <IconChartLine
          />
          نوع نمودار
        </>
      ),
      value: null,
    },
    {
      label: (
        <>
          <IconChartLine
          />
          Line
        </>
      ),
      value: "line",
    },
    {
      label: (
        <>
          <IconChartBar
          />
          میله‌ای
        </>
      ),
      value: "bar",
    },
    {
      label: (
        <>
          <IconChartPie
          />
          دایره‌ای
        </>
      ),
      value: "pie",
    },
  ]
  return (
    <Example title="با آیکن‌ها">
      <div className="flex flex-col gap-4">
        <Select items={items}>
          <SelectTrigger size="sm">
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
        <Select items={items}>
          <SelectTrigger size="default">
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
      </div>
    </Example>
  )
}

function SelectWithGroups() {
  const fruits = [
    { label: "سیب", value: "apple" },
    { label: "موز", value: "banana" },
    { label: "بلوبری", value: "blueberry" },
  ]
  const vegetables = [
    { label: "هویج", value: "carrot" },
    { label: "کلم بروکلی", value: "broccoli" },
    { label: "اسفناج", value: "spinach" },
  ]
  const allItems = [
    { label: "یک میوه انتخاب کنید", value: null },
    ...fruits,
    ...vegetables,
  ]
  return (
    <Example title="با گروه‌ها و برچسب‌ها">
      <Select items={allItems}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>میوه‌ها</SelectLabel>
            {fruits.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>سبزیجات</SelectLabel>
            {vegetables.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Example>
  )
}

function SelectLargeList() {
  const items = [
    { label: "یک آیتم انتخاب کنید", value: null },
    ...Array.from({ length: 100 }).map((_, i) => ({
      label: `Item ${i}`,
      value: `item-${i}`,
    })),
  ]
  return (
    <Example title="فهرست بلند">
      <Select items={items}>
        <SelectTrigger>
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
    </Example>
  )
}

function SelectSizes() {
  const items = [
    { label: "یک میوه انتخاب کنید", value: null },
    { label: "سیب", value: "apple" },
    { label: "موز", value: "banana" },
    { label: "بلوبری", value: "blueberry" },
  ]
  return (
    <Example title="اندازه‌ها">
      <div className="flex flex-col gap-4">
        <Select items={items}>
          <SelectTrigger size="sm">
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
        <Select items={items}>
          <SelectTrigger size="default">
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
      </div>
    </Example>
  )
}

function SelectWithButton() {
  const items = [
    { label: "یک میوه انتخاب کنید", value: null },
    { label: "سیب", value: "apple" },
    { label: "موز", value: "banana" },
    { label: "بلوبری", value: "blueberry" },
  ]
  return (
    <Example title="با دکمه">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <Select items={items}>
            <SelectTrigger size="sm">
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
          <Button variant="outline" size="sm">
            ثبت
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Select items={items}>
            <SelectTrigger>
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
          <Button variant="outline">ثبت</Button>
        </div>
      </div>
    </Example>
  )
}

function SelectItemAligned() {
  const items = [
    { label: "یک میوه انتخاب کنید", value: null },
    { label: "سیب", value: "apple" },
    { label: "موز", value: "banana" },
    { label: "بلوبری", value: "blueberry" },
    { label: "انگور", value: "grapes", disabled: true },
    { label: "آناناس", value: "pineapple" },
  ]
  return (
    <Example title="چیده با آیتم">
      <Select items={items}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={true}>
          <SelectGroup>
            {items.map((item) => (
              <SelectItem
                key={item.value}
                value={item.value}
                disabled={item.disabled}
              >
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Example>
  )
}

function SelectWithField() {
  const items = [
    { label: "یک میوه انتخاب کنید", value: null },
    { label: "سیب", value: "apple" },
    { label: "موز", value: "banana" },
    { label: "بلوبری", value: "blueberry" },
    { label: "انگور", value: "grapes" },
    { label: "آناناس", value: "pineapple" },
  ]
  return (
    <Example title="با Field">
      <Field>
        <FieldLabel htmlFor="select-fruit">میوهٔ دلخواه</FieldLabel>
        <Select items={items}>
          <SelectTrigger id="select-fruit">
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
        <FieldDescription>
          میوهٔ دلخواهتان را از فهرست انتخاب کنید.
        </FieldDescription>
      </Field>
    </Example>
  )
}

function SelectInvalid() {
  const items = [
    { label: "یک میوه انتخاب کنید", value: null },
    { label: "سیب", value: "apple" },
    { label: "موز", value: "banana" },
    { label: "بلوبری", value: "blueberry" },
    { label: "انگور", value: "grapes" },
    { label: "آناناس", value: "pineapple" },
  ]
  return (
    <Example title="نامعتبر">
      <div className="flex flex-col gap-4">
        <Select items={items}>
          <SelectTrigger aria-invalid="true">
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
        <Field data-invalid>
          <FieldLabel htmlFor="select-fruit-invalid">میوهٔ دلخواه</FieldLabel>
          <Select items={items}>
            <SelectTrigger id="select-fruit-invalid" aria-invalid>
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
          <FieldError errors={[{ message: "یک میوهٔ معتبر انتخاب کنید." }]} />
        </Field>
      </div>
    </Example>
  )
}

function SelectInline() {
  const items = [
    { label: "فیلتر", value: null },
    { label: "همه", value: "all" },
    { label: "فعال", value: "active" },
    { label: "غیرفعال", value: "inactive" },
  ]
  return (
    <Example title="درون‌خطی با Input و NativeSelect">
      <div className="flex items-center gap-2">
        <Input placeholder="جستجو..." className="flex-1" />
        <Select items={items}>
          <SelectTrigger className="w-[140px]">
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
        <NativeSelect className="w-[140px]">
          <NativeSelectOption value="">مرتب‌سازی بر اساس</NativeSelectOption>
          <NativeSelectOption value="name">نام</NativeSelectOption>
          <NativeSelectOption value="date">تاریخ</NativeSelectOption>
          <NativeSelectOption value="status">وضعیت</NativeSelectOption>
        </NativeSelect>
      </div>
    </Example>
  )
}

function SelectDisabled() {
  const items = [
    { label: "یک میوه انتخاب کنید", value: null },
    { label: "سیب", value: "apple" },
    { label: "موز", value: "banana" },
    { label: "بلوبری", value: "blueberry" },
    { label: "انگور", value: "grapes", disabled: true },
    { label: "آناناس", value: "pineapple" },
  ]
  return (
    <Example title="غیرفعال">
      <Select items={items} disabled>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {items.map((item) => (
              <SelectItem
                key={item.value}
                value={item.value}
                disabled={item.disabled}
              >
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Example>
  )
}

const plans = [
  {
    name: "پایه",
    description: "مناسب افرادی که تازه شروع کرده‌اند.",
  },
  {
    name: "حرفه‌ای",
    description: "مناسب تیم‌ها و کسب‌وکارهای رو به رشد.",
  },
  {
    name: "سازمانی",
    description: "امکانات پیشرفته برای سازمان‌های بزرگ.",
  },
]

function SelectPlan() {
  return (
    <Example title="طرح اشتراک">
      <Select
        defaultValue={plans[0]}
        itemToStringValue={(plan: (typeof plans)[number]) => plan.name}
      >
        <SelectTrigger className="h-auto! w-72">
          <SelectValue>
            {(value: (typeof plans)[number]) => <SelectPlanItem plan={value} />}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {plans.map((plan) => (
              <SelectItem key={plan.name} value={plan}>
                <SelectPlanItem plan={plan} />
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Example>
  )
}

function SelectPlanItem({ plan }: { plan: (typeof plans)[number] }) {
  return (
    <Item size="xs" className="w-full p-0">
      <ItemContent className="gap-0 normal-case">
        <ItemTitle className="font-sans">{plan.name}</ItemTitle>
        <ItemDescription className="text-xs font-normal tracking-normal">
          {plan.description}
        </ItemDescription>
      </ItemContent>
    </Item>
  )
}

function SelectMultiple() {
  const items = [
    { label: "سیب", value: "apple" },
    { label: "موز", value: "banana" },
    { label: "بلوبری", value: "blueberry" },
    { label: "انگور", value: "grapes" },
    { label: "آناناس", value: "pineapple" },
    { label: "توت‌فرنگی", value: "strawberry" },
    { label: "هندوانه", value: "watermelon" },
  ]
  return (
    <Example title="انتخاب چندتایی">
      <Select items={items} multiple defaultValue={[]}>
        <SelectTrigger className="w-72">
          <SelectValue>
            {(value: string[]) => {
              if (value.length === 0) {
                return "انتخاب میوه‌ها"
              }
              if (value.length === 1) {
                return items.find((item) => item.value === value[0])?.label
              }
              return `${value.length} fruits selected`
            }}
          </SelectValue>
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
    </Example>
  )
}

function SelectInDialog() {
  const items = [
    { label: "یک میوه انتخاب کنید", value: null },
    { label: "سیب", value: "apple" },
    { label: "موز", value: "banana" },
    { label: "بلوبری", value: "blueberry" },
    { label: "انگور", value: "grapes" },
    { label: "آناناس", value: "pineapple" },
  ]
  return (
    <Example title="در Dialog">
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>
          باز کردن Dialog
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>نمونهٔ Select</DialogTitle>
            <DialogDescription>
              با Select زیر یک میوه انتخاب کنید.
            </DialogDescription>
          </DialogHeader>
          <Select items={items}>
            <SelectTrigger>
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
        </DialogContent>
      </Dialog>
    </Example>
  )
}
