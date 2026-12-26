import { Button } from '@bonyad/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@bonyad/ui/dialog'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@bonyad/ui/drawer'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from '@bonyad/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@bonyad/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@bonyad/ui/sheet'
import { Toaster } from '@bonyad/ui/sonner'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { toast } from 'sonner'

const meta = {
  title: 'Bonyad/Sonner',
  decorators: [(Story) => <div className="p-6">{Story()}</div>],
} satisfies Meta

export default meta
type Story = StoryObj

function OverlayWithToast() {
  const [undone, setUndone] = useState(0)

  const showToast = () =>
    toast('آیتم از سبد خرید حذف شد', {
      duration: 60_000,
      action: {
        label: 'بازگردانی',
        onClick: () => setUndone((n) => n + 1),
      },
    })

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Sheet>
        <SheetTrigger render={<Button variant="outline" />}>
          باز کردن شیت
        </SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>سبد خرید</SheetTitle>
            <SheetDescription>آیتم‌های انتخاب‌شدهٔ شما</SheetDescription>
          </SheetHeader>
          <div className="p-4">
            <Button onClick={showToast}>حذف آیتم (شیت)</Button>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet modal={false} closeOnOutsidePress>
        <SheetTrigger render={<Button variant="outline" />}>
          شیت غیرمودال
        </SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>فیلترها</SheetTitle>
            <SheetDescription>فیلترهای غیرمودال</SheetDescription>
          </SheetHeader>
          <div className="p-4">
            <Button onClick={showToast}>حذف آیتم (غیرمودال)</Button>
          </div>
        </SheetContent>
      </Sheet>

      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>
          باز کردن دیالوگ
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ویرایش سفارش</DialogTitle>
            <DialogDescription>جزئیات سفارش را تغییر دهید</DialogDescription>
          </DialogHeader>
          <Button onClick={showToast}>حذف آیتم (دیالوگ)</Button>
        </DialogContent>
      </Dialog>

      <Drawer>
        <DrawerTrigger render={<Button variant="outline" />}>
          باز کردن کشو
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>گزینه‌های سفارش</DrawerTitle>
            <DrawerDescription>اقدام مورد نظر را انتخاب کنید</DrawerDescription>
          </DrawerHeader>
          <div className="p-4">
            <Button onClick={showToast}>حذف آیتم (کشو)</Button>
          </div>
        </DrawerContent>
      </Drawer>

      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>
          باز کردن پاپ‌اور
        </PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>برچسب‌ها</PopoverTitle>
          <Button onClick={showToast}>حذف آیتم (پاپ‌اور)</Button>
        </PopoverContent>
      </Popover>

      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>
          باز کردن منو
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem closeOnSelect={false} onSelect={showToast}>
            حذف آیتم (منو)
          </DropdownMenuItem>
          <DropdownMenuItem>جزئیات</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Select
        items={{ tehran: 'تهران', shiraz: 'شیراز' }}
        defaultValue="tehran"
        onOpenChange={(open) => {
          if (open) showToast()
        }}
      >
        <SelectTrigger aria-label="شهر">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="tehran">تهران</SelectItem>
          <SelectItem value="shiraz">شیراز</SelectItem>
        </SelectContent>
      </Select>

      <span data-testid="undo-count">بازگردانی: {undone}</span>
      <Toaster position="bottom-center" />
    </div>
  )
}

export const OverOverlays: Story = {
  render: () => <OverlayWithToast />,
}
