import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@bonyad/ui/field'
import {
  Listbox,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxItemIcon,
  ListboxSeparator,
} from '@bonyad/ui/listbox'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconBike, IconBuildingStore, IconTruck } from '@tabler/icons-react'
import { useState } from 'react'

const meta = {
  title: 'Bonyad/Listbox',
  component: Listbox,
  decorators: [(Story) => <div className="w-full max-w-sm p-4">{Story()}</div>],
} satisfies Meta<typeof Listbox>

export default meta
type Story = StoryObj<typeof meta>

const SHIPPING = [
  {
    value: 'courier',
    label: 'پیک موتوری',
    note: 'تحویل همان روز، داخل شهر',
    icon: IconBike,
  },
  {
    value: 'post',
    label: 'پست پیشتاز',
    note: '۲ تا ۴ روز کاری',
    icon: IconTruck,
  },
  {
    value: 'pickup',
    label: 'تحویل حضوری',
    note: 'فعلاً در دسترس نیست',
    icon: IconBuildingStore,
    disabled: true,
  },
]

export const WithIcons: Story = {
  render: function WithIconsStory() {
    const [method, setMethod] = useState<string | null>('courier')
    return (
      <Field>
        <FieldLabel htmlFor="shipping">روش ارسال</FieldLabel>
        <Listbox id="shipping" value={method} onValueChange={setMethod}>
          {SHIPPING.map(({ value, label, note, icon: Icon, disabled }) => (
            <ListboxItem
              key={value}
              value={value}
              label={label}
              disabled={disabled}
            >
              <ListboxItemIcon>
                <Icon />
              </ListboxItemIcon>
              <span className="flex min-w-0 flex-col">
                {label}
                <span className="text-xs text-muted-foreground">{note}</span>
              </span>
            </ListboxItem>
          ))}
        </Listbox>
      </Field>
    )
  },
}

export const MultipleInGroups: Story = {
  render: function MultipleStory() {
    const [columns, setColumns] = useState(['number', 'customer', 'total'])
    return (
      <Field>
        <FieldLabel htmlFor="columns">ستون‌های گزارش</FieldLabel>
        <Listbox
          id="columns"
          multiple
          value={columns}
          onValueChange={setColumns}
          className="max-h-none"
        >
          <ListboxGroup>
            <ListboxGroupLabel>سفارش</ListboxGroupLabel>
            <ListboxItem value="number">شمارهٔ سفارش</ListboxItem>
            <ListboxItem value="date">تاریخ ثبت</ListboxItem>
            <ListboxItem value="status">وضعیت</ListboxItem>
          </ListboxGroup>
          <ListboxSeparator />
          <ListboxGroup>
            <ListboxGroupLabel>مشتری و پرداخت</ListboxGroupLabel>
            <ListboxItem value="customer">نام مشتری</ListboxItem>
            <ListboxItem value="total">مبلغ کل</ListboxItem>
          </ListboxGroup>
        </Listbox>
        <FieldDescription>با Shift یک بازه را انتخاب کنید.</FieldDescription>
      </Field>
    )
  },
}

const CITIES = [
  'اراک',
  'اردبیل',
  'ارومیه',
  'اصفهان',
  'اهواز',
  'بندرعباس',
  'تبریز',
  'تهران',
  'رشت',
  'زاهدان',
  'زنجان',
  'ساری',
  'شیراز',
  'قزوین',
  'قم',
  'کرمان',
  'مشهد',
  'یزد',
]

export const LongList: Story = {
  render: () => (
    <Field>
      <FieldLabel htmlFor="city">شهر انبار</FieldLabel>
      <Listbox id="city" defaultValue="مشهد" className="max-h-56">
        {CITIES.map((city) => (
          <ListboxItem key={city} value={city}>
            {city}
          </ListboxItem>
        ))}
      </Listbox>
    </Field>
  ),
}

const priorities = (
  <>
    <ListboxItem value="low">کم</ListboxItem>
    <ListboxItem value="normal">معمولی</ListboxItem>
    <ListboxItem value="high">فوری</ListboxItem>
  </>
)

export const States: Story = {
  render: () => (
    <FieldGroup>
      <Field data-invalid>
        <FieldLabel htmlFor="priority-invalid">اولویت</FieldLabel>
        <Listbox id="priority-invalid" aria-invalid>
          {priorities}
        </Listbox>
        <FieldError>اولویت تیکت را انتخاب کنید.</FieldError>
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="priority-disabled">اولویت قفل‌شده</FieldLabel>
        <Listbox id="priority-disabled" disabled defaultValue="normal">
          {priorities}
        </Listbox>
      </Field>
      <Field>
        <FieldLabel htmlFor="size">اندازه</FieldLabel>
        <Listbox id="size" orientation="horizontal" defaultValue="m">
          <ListboxItem value="s">کوچک</ListboxItem>
          <ListboxItem value="m">متوسط</ListboxItem>
          <ListboxItem value="l">بزرگ</ListboxItem>
        </Listbox>
      </Field>
    </FieldGroup>
  ),
}
