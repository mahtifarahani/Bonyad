import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@bonyad/ui/select'
import { Toggle } from '@bonyad/ui/toggle'
import { ToggleGroup, ToggleGroupItem } from '@bonyad/ui/toggle-group'
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarLink,
  ToolbarSeparator,
} from '@bonyad/ui/toolbar'
import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  IconAlignCenter,
  IconAlignLeft,
  IconAlignRight,
  IconArrowBackUp,
  IconArrowForwardUp,
  IconBold,
  IconDots,
  IconItalic,
  IconLayoutGrid,
  IconLink,
  IconList,
  IconPlus,
  IconStar,
  IconTrash,
  IconUnderline,
} from '@tabler/icons-react'

const meta = {
  title: 'Bonyad/Toolbar',
  component: Toolbar,
  decorators: [(Story) => <div className="p-4">{Story()}</div>],
} satisfies Meta<typeof Toolbar>

export default meta
type Story = StoryObj<typeof meta>

const STATUSES = [
  { value: 'all', label: 'همهٔ وضعیت‌ها' },
  { value: 'paid', label: 'پرداخت‌شده' },
  { value: 'sent', label: 'ارسال‌شده' },
]

export const OverATable: Story = {
  render: () => (
    <Toolbar aria-label="سفارش‌ها">
      <ToolbarButton variant="default">
        <IconPlus data-icon="inline-start" />
        سفارش جدید
      </ToolbarButton>
      <ToolbarSeparator />
      <Select items={STATUSES} defaultValue="all">
        <ToolbarButton render={<SelectTrigger size="sm" />} aria-label="وضعیت">
          <SelectValue />
        </ToolbarButton>
        <SelectContent>
          <SelectGroup>
            {STATUSES.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <ToolbarInput aria-label="جستجوی سفارش" placeholder="شماره یا مشتری…" />
      <Toggle size="sm" aria-label="فقط ستاره‌دارها">
        <IconStar />
      </Toggle>
      <ToolbarSeparator />
      <ToggleGroup size="sm" defaultValue={['list']} aria-label="نما">
        <ToggleGroupItem value="list" aria-label="فهرست">
          <IconList />
        </ToggleGroupItem>
        <ToggleGroupItem value="grid" aria-label="شبکه">
          <IconLayoutGrid />
        </ToggleGroupItem>
      </ToggleGroup>
      <ToolbarSeparator />
      <ToolbarLink href="#export">خروجی اکسل</ToolbarLink>
      <DropdownMenu>
        <ToolbarButton
          size="icon-sm"
          aria-label="کارهای بیشتر"
          render={<DropdownMenuTrigger className="px-2" />}
        >
          <IconDots className="size-4" />
        </ToolbarButton>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuItem>چاپ فاکتورها</DropdownMenuItem>
            <DropdownMenuItem>بایگانی</DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </Toolbar>
  ),
}

export const Editor: Story = {
  render: () => (
    <Toolbar aria-label="قالب متن">
      <ToolbarGroup aria-label="تاریخچه">
        <ToolbarButton size="icon-sm" aria-label="واگرد">
          <IconArrowBackUp className="rtl:-scale-x-100" />
        </ToolbarButton>
        <ToolbarButton size="icon-sm" aria-label="ازنو" disabled>
          <IconArrowForwardUp className="rtl:-scale-x-100" />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToggleGroup
        multiple
        size="sm"
        defaultValue={['bold']}
        aria-label="سبک نوشته"
      >
        <ToggleGroupItem value="bold" aria-label="پررنگ">
          <IconBold />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="کج">
          <IconItalic />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="زیرخط">
          <IconUnderline />
        </ToggleGroupItem>
      </ToggleGroup>
      <ToolbarSeparator />
      <ToggleGroup size="sm" defaultValue={['right']} aria-label="تراز">
        <ToggleGroupItem value="right" aria-label="راست‌چین">
          <IconAlignRight />
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="وسط‌چین">
          <IconAlignCenter />
        </ToggleGroupItem>
        <ToggleGroupItem value="left" aria-label="چپ‌چین">
          <IconAlignLeft />
        </ToggleGroupItem>
      </ToggleGroup>
      <ToolbarSeparator />
      <ToolbarButton>
        <IconLink data-icon="inline-start" />
        پیوند
      </ToolbarButton>
    </Toolbar>
  ),
}

export const Vertical: Story = {
  render: () => (
    <Toolbar orientation="vertical" aria-label="ابزارهای بنر">
      <ToolbarButton size="icon-sm" aria-label="افزودن">
        <IconPlus />
      </ToolbarButton>
      <ToolbarButton size="icon-sm" aria-label="پیوند">
        <IconLink />
      </ToolbarButton>
      <ToolbarSeparator />
      <ToolbarButton size="icon-sm" color="destructive" aria-label="حذف">
        <IconTrash />
      </ToolbarButton>
    </Toolbar>
  ),
}
