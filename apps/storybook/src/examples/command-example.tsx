"use client"

import * as React from "react"

import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button } from "@bonyad/ui/button"
import { Card, CardContent } from "@bonyad/ui/card"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@bonyad/ui/command"
import { IconCalendar, IconMoodSmile, IconCalculator, IconUser, IconCreditCard, IconSettings, IconHome, IconInbox, IconFileText, IconFolder, IconPlus, IconFolderPlus, IconCopy, IconCut, IconClipboard, IconTrash, IconLayoutGrid, IconList, IconZoomIn, IconZoomOut, IconBell, IconHelpCircle, IconPhoto, IconCode } from "@tabler/icons-react"

export default function CommandExample() {
  return (
    <ExampleWrapper>
      <CommandInline />
      <CommandBasic />
      <CommandWithShortcuts />
      <CommandWithGroups />
      <CommandManyItems />
    </ExampleWrapper>
  )
}

function CommandInline() {
  return (
    <Example title="درون‌خطی">
      <Card className="w-full p-0">
        <CardContent className="p-0">
          <Command>
            <CommandInput placeholder="یک دستور بنویسید یا جستجو کنید..." />
            <CommandList>
              <CommandEmpty>نتیجه‌ای پیدا نشد.</CommandEmpty>
              <CommandGroup heading="پیشنهادها">
                <CommandItem>
                  <IconCalendar
                  />
                  <span>تقویم</span>
                </CommandItem>
                <CommandItem>
                  <IconMoodSmile
                  />
                  <span>جستجوی ایموجی</span>
                </CommandItem>
                <CommandItem>
                  <IconCalculator
                  />
                  <span>ماشین‌حساب</span>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="تنظیمات">
                <CommandItem>
                  <IconUser
                  />
                  <span>نمایه</span>
                  <CommandShortcut>⌘P</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconCreditCard
                  />
                  <span>صورت‌حساب</span>
                  <CommandShortcut>⌘B</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconSettings
                  />
                  <span>تنظیمات</span>
                  <CommandShortcut>⌘S</CommandShortcut>
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </CardContent>
      </Card>
    </Example>
  )
}

function CommandBasic() {
  const [open, setOpen] = React.useState(false)

  return (
    <Example title="پایه">
      <div className="flex flex-col gap-4">
        <Button
          onClick={() => setOpen(true)}
          variant="outline"
          className="w-fit"
        >
          باز کردن منو
        </Button>
        <CommandDialog open={open} onOpenChange={setOpen}>
          <Command>
            <CommandInput placeholder="یک دستور بنویسید یا جستجو کنید..." />
            <CommandList>
              <CommandEmpty>نتیجه‌ای پیدا نشد.</CommandEmpty>
              <CommandGroup heading="پیشنهادها">
                <CommandItem>تقویم</CommandItem>
                <CommandItem>جستجوی ایموجی</CommandItem>
                <CommandItem>ماشین‌حساب</CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </CommandDialog>
      </div>
    </Example>
  )
}

function CommandWithShortcuts() {
  const [open, setOpen] = React.useState(false)

  return (
    <Example title="با میان‌برها">
      <div className="flex flex-col gap-4">
        <Button
          onClick={() => setOpen(true)}
          variant="outline"
          className="w-fit"
        >
          باز کردن منو
        </Button>
        <CommandDialog open={open} onOpenChange={setOpen}>
          <Command>
            <CommandInput placeholder="یک دستور بنویسید یا جستجو کنید..." />
            <CommandList>
              <CommandEmpty>نتیجه‌ای پیدا نشد.</CommandEmpty>
              <CommandGroup heading="تنظیمات">
                <CommandItem>
                  <IconUser
                  />
                  <span>نمایه</span>
                  <CommandShortcut>⌘P</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconCreditCard
                  />
                  <span>صورت‌حساب</span>
                  <CommandShortcut>⌘B</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconSettings
                  />
                  <span>تنظیمات</span>
                  <CommandShortcut>⌘S</CommandShortcut>
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </CommandDialog>
      </div>
    </Example>
  )
}

function CommandWithGroups() {
  const [open, setOpen] = React.useState(false)

  return (
    <Example title="با گروه‌ها">
      <div className="flex flex-col gap-4">
        <Button
          onClick={() => setOpen(true)}
          variant="outline"
          className="w-fit"
        >
          باز کردن منو
        </Button>
        <CommandDialog open={open} onOpenChange={setOpen}>
          <Command>
            <CommandInput placeholder="یک دستور بنویسید یا جستجو کنید..." />
            <CommandList>
              <CommandEmpty>نتیجه‌ای پیدا نشد.</CommandEmpty>
              <CommandGroup heading="پیشنهادها">
                <CommandItem>
                  <IconCalendar
                  />
                  <span>تقویم</span>
                </CommandItem>
                <CommandItem>
                  <IconMoodSmile
                  />
                  <span>جستجوی ایموجی</span>
                </CommandItem>
                <CommandItem>
                  <IconCalculator
                  />
                  <span>ماشین‌حساب</span>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="تنظیمات">
                <CommandItem>
                  <IconUser
                  />
                  <span>نمایه</span>
                  <CommandShortcut>⌘P</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconCreditCard
                  />
                  <span>صورت‌حساب</span>
                  <CommandShortcut>⌘B</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconSettings
                  />
                  <span>تنظیمات</span>
                  <CommandShortcut>⌘S</CommandShortcut>
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </CommandDialog>
      </div>
    </Example>
  )
}

function CommandManyItems() {
  const [open, setOpen] = React.useState(false)

  return (
    <Example title="گروه‌ها و آیتم‌های زیاد">
      <div className="flex flex-col gap-4">
        <Button
          onClick={() => setOpen(true)}
          variant="outline"
          className="w-fit"
        >
          باز کردن منو
        </Button>
        <CommandDialog open={open} onOpenChange={setOpen}>
          <Command>
            <CommandInput placeholder="یک دستور بنویسید یا جستجو کنید..." />
            <CommandList>
              <CommandEmpty>نتیجه‌ای پیدا نشد.</CommandEmpty>
              <CommandGroup heading="ناوبری">
                <CommandItem>
                  <IconHome
                  />
                  <span>خانه</span>
                  <CommandShortcut>⌘H</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconInbox
                  />
                  <span>صندوق ورودی</span>
                  <CommandShortcut>⌘I</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconFileText
                  />
                  <span>اسناد</span>
                  <CommandShortcut>⌘D</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconFolder
                  />
                  <span>پوشه‌ها</span>
                  <CommandShortcut>⌘F</CommandShortcut>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="اقدام‌ها">
                <CommandItem>
                  <IconPlus
                  />
                  <span>فایل جدید</span>
                  <CommandShortcut>⌘N</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconFolderPlus
                  />
                  <span>پوشهٔ جدید</span>
                  <CommandShortcut>⇧⌘N</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconCopy
                  />
                  <span>کپی</span>
                  <CommandShortcut>⌘C</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconCut
                  />
                  <span>برش</span>
                  <CommandShortcut>⌘X</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconClipboard
                  />
                  <span>جای‌گذاری</span>
                  <CommandShortcut>⌘V</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconTrash
                  />
                  <span>حذف</span>
                  <CommandShortcut>⌫</CommandShortcut>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="نمایش">
                <CommandItem>
                  <IconLayoutGrid
                  />
                  <span>نمای شبکه‌ای</span>
                </CommandItem>
                <CommandItem>
                  <IconList
                  />
                  <span>نمای فهرستی</span>
                </CommandItem>
                <CommandItem>
                  <IconZoomIn
                  />
                  <span>بزرگ‌نمایی</span>
                  <CommandShortcut>⌘+</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconZoomOut
                  />
                  <span>کوچک‌نمایی</span>
                  <CommandShortcut>⌘-</CommandShortcut>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="حساب کاربری">
                <CommandItem>
                  <IconUser
                  />
                  <span>نمایه</span>
                  <CommandShortcut>⌘P</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconCreditCard
                  />
                  <span>صورت‌حساب</span>
                  <CommandShortcut>⌘B</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconSettings
                  />
                  <span>تنظیمات</span>
                  <CommandShortcut>⌘S</CommandShortcut>
                </CommandItem>
                <CommandItem>
                  <IconBell
                  />
                  <span>اعلان‌ها</span>
                </CommandItem>
                <CommandItem>
                  <IconHelpCircle
                  />
                  <span>راهنما و پشتیبانی</span>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="ابزارها">
                <CommandItem>
                  <IconCalculator
                  />
                  <span>ماشین‌حساب</span>
                </CommandItem>
                <CommandItem>
                  <IconCalendar
                  />
                  <span>تقویم</span>
                </CommandItem>
                <CommandItem>
                  <IconPhoto
                  />
                  <span>ویرایشگر تصویر</span>
                </CommandItem>
                <CommandItem>
                  <IconCode
                  />
                  <span>ویرایشگر کد</span>
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </CommandDialog>
      </div>
    </Example>
  )
}
