import { Button } from '@bonyad/ui/button'
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from '@bonyad/ui/combobox'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@bonyad/ui/command'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@bonyad/ui/context-menu'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarTrigger,
} from '@bonyad/ui/menubar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@bonyad/ui/select'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

const meta = {
  title: 'Bonyad/Menu Label',
  component: DropdownMenuLabel,
} satisfies Meta<typeof DropdownMenuLabel>

export default meta
type Story = StoryObj<typeof meta>

const CITIES = ['تهران', 'اصفهان', 'شیراز']

/** shadcn's classic markup: a label right in the menu, and a `CommandDialog` without a `Command`. */
export const WithoutAGroup: Story = {
  render: function WithoutAGroup() {
    const [open, setOpen] = useState(false)
    return (
      <div className="flex flex-wrap items-center gap-4 p-4">
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" />}>
            حساب
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>سارا محمدی</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>فروشگاه</DropdownMenuLabel>
              <DropdownMenuItem>تنظیمات</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuItem>خروج</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <ContextMenu>
          <ContextMenuTrigger className="rounded-md border border-dashed px-4 py-2 text-sm">
            راست‌کلیک کنید
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuLabel>سفارش</ContextMenuLabel>
            <ContextMenuSeparator />
            <ContextMenuItem>ویرایش</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>

        <Menubar>
          <MenubarMenu>
            <MenubarTrigger>پرونده</MenubarTrigger>
            <MenubarContent>
              <MenubarLabel>آخرین پرونده‌ها</MenubarLabel>
              <MenubarItem>گزارش آذر</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>

        <Select>
          <SelectTrigger aria-label="شهر فروشگاه">
            <SelectValue placeholder="انتخاب شهر" />
          </SelectTrigger>
          <SelectContent>
            <SelectLabel>شهرها</SelectLabel>
            {CITIES.map((city) => (
              <SelectItem key={city} value={city}>
                {city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Combobox items={CITIES}>
          <ComboboxInput aria-label="جستجوی شهر" placeholder="جستجوی شهر" />
          <ComboboxContent>
            <ComboboxList>
              <ComboboxLabel>همهٔ شهرها</ComboboxLabel>
              {CITIES.map((city) => (
                <ComboboxItem key={city} value={city}>
                  {city}
                </ComboboxItem>
              ))}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>

        <Button variant="outline" onClick={() => setOpen(true)}>
          فرمان‌ها
        </Button>
        <CommandDialog open={open} onOpenChange={setOpen}>
          <CommandInput aria-label="جستجوی فرمان" placeholder="جستجوی فرمان" />
          <CommandList>
            <CommandEmpty>فرمانی پیدا نشد.</CommandEmpty>
            <CommandGroup heading="صفحه‌ها">
              <CommandItem>سفارش‌ها</CommandItem>
              <CommandItem>مشتریان</CommandItem>
            </CommandGroup>
          </CommandList>
        </CommandDialog>
      </div>
    )
  },
}
