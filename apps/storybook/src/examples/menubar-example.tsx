"use client"

import * as React from "react"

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
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@bonyad/ui/menubar"
import { IconFile, IconFolder, IconDeviceFloppy, IconCircleDashed, IconBold, IconItalic, IconUnderline, IconPhoto, IconLink, IconTable, IconSearch, IconCheck, IconTrash, IconUser, IconSettings, IconLogout, IconCopy, IconCut, IconClipboard } from "@tabler/icons-react"

export default function MenubarExample() {
  return (
    <ExampleWrapper>
      <MenubarBasic />
      <MenubarWithSubmenu />
      <MenubarSides />
      <MenubarWithCheckboxes />
      <MenubarWithRadio />
      <MenubarWithIcons />
      <MenubarWithShortcuts />
      <MenubarFormat />
      <MenubarInsert />
      <MenubarDestructive />
      <MenubarInDialog />
      <MenubarWithInset />
    </ExampleWrapper>
  )
}

function MenubarBasic() {
  return (
    <Example title="پایه">
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>فایل</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              تب جدید <MenubarShortcut>⌘T</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              پنجرهٔ جدید <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem disabled>پنجرهٔ ناشناس جدید</MenubarItem>
            <MenubarSeparator />
            <MenubarItem>
              چاپ... <MenubarShortcut>⌘P</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>ویرایش</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              واگرد <MenubarShortcut>⌘Z</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              انجام دوباره <MenubarShortcut>⇧⌘Z</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem>برش</MenubarItem>
            <MenubarItem>کپی</MenubarItem>
            <MenubarItem>جای‌گذاری</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </Example>
  )
}

function MenubarSides() {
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
          <Menubar key={side}>
            <MenubarMenu>
              <MenubarTrigger className="capitalize">
                {side.replace("-", " ")}
              </MenubarTrigger>
              <MenubarContent side={side}>
                <MenubarGroup>
                  <MenubarItem>تب جدید</MenubarItem>
                  <MenubarItem>پنجرهٔ جدید</MenubarItem>
                  <MenubarItem>پنجرهٔ ناشناس جدید</MenubarItem>
                </MenubarGroup>
              </MenubarContent>
            </MenubarMenu>
          </Menubar>
        ))}
      </div>
    </Example>
  )
}

function MenubarWithSubmenu() {
  return (
    <Example title="با زیرمنو">
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>فایل</MenubarTrigger>
          <MenubarContent>
            <MenubarSub>
              <MenubarSubTrigger>اشتراک‌گذاری</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>پیوند ایمیل</MenubarItem>
                <MenubarItem>پیام‌ها</MenubarItem>
                <MenubarItem>یادداشت‌ها</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem>
              چاپ... <MenubarShortcut>⌘P</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>ویرایش</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              واگرد <MenubarShortcut>⌘Z</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              انجام دوباره <MenubarShortcut>⇧⌘Z</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger>یافتن</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>یافتن...</MenubarItem>
                <MenubarItem>یافتن بعدی</MenubarItem>
                <MenubarItem>یافتن قبلی</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem>برش</MenubarItem>
            <MenubarItem>کپی</MenubarItem>
            <MenubarItem>جای‌گذاری</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </Example>
  )
}

function MenubarWithCheckboxes() {
  return (
    <Example title="با Checkboxها">
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>نمایش</MenubarTrigger>
          <MenubarContent className="w-64">
            <MenubarCheckboxItem>همیشه نوار نشانک‌ها نمایش داده شود</MenubarCheckboxItem>
            <MenubarCheckboxItem checked>
              همیشه نشانی کامل نمایش داده شود
            </MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarItem inset>
              بارگذاری دوباره <MenubarShortcut>⌘R</MenubarShortcut>
            </MenubarItem>
            <MenubarItem disabled inset>
              بارگذاری اجباری <MenubarShortcut>⇧⌘R</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>قالب</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem checked>خط‌خورده</MenubarCheckboxItem>
            <MenubarCheckboxItem>کد</MenubarCheckboxItem>
            <MenubarCheckboxItem>بالانویس</MenubarCheckboxItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </Example>
  )
}

function MenubarWithRadio() {
  const [user, setUser] = React.useState("benoit")
  const [theme, setTheme] = React.useState("system")

  return (
    <Example title="با Radio">
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>نمایه‌ها</MenubarTrigger>
          <MenubarContent>
            <MenubarRadioGroup value={user} onValueChange={setUser}>
              <MenubarRadioItem value="andy">امیر</MenubarRadioItem>
              <MenubarRadioItem value="benoit">بهرام</MenubarRadioItem>
              <MenubarRadioItem value="luis">لیلا</MenubarRadioItem>
            </MenubarRadioGroup>
            <MenubarSeparator />
            <MenubarItem inset>ویرایش...</MenubarItem>
            <MenubarItem inset>افزودن نمایه...</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>پوسته</MenubarTrigger>
          <MenubarContent>
            <MenubarRadioGroup value={theme} onValueChange={setTheme}>
              <MenubarRadioItem value="light">روشن</MenubarRadioItem>
              <MenubarRadioItem value="dark">تیره</MenubarRadioItem>
              <MenubarRadioItem value="system">سیستم</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </Example>
  )
}

function MenubarWithIcons() {
  return (
    <Example title="با آیکن‌ها">
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>فایل</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              <IconFile
              />
              فایل جدید <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              <IconFolder
              />
              باز کردن پوشه
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem>
              <IconDeviceFloppy
              />
              ذخیره <MenubarShortcut>⌘S</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>بیشتر</MenubarTrigger>
          <MenubarContent>
            <MenubarGroup>
              <MenubarItem>
                <IconCircleDashed
                />
                تنظیمات
              </MenubarItem>
              <MenubarItem>
                <IconCircleDashed
                />
                راهنما
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem variant="destructive">
                <IconCircleDashed
                />
                حذف
              </MenubarItem>
            </MenubarGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </Example>
  )
}

function MenubarWithShortcuts() {
  return (
    <Example title="با میان‌برها">
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>فایل</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              تب جدید <MenubarShortcut>⌘T</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              پنجرهٔ جدید <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              چاپ... <MenubarShortcut>⌘P</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>ویرایش</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              واگرد <MenubarShortcut>⌘Z</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              انجام دوباره <MenubarShortcut>⇧⌘Z</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem>
              برش <MenubarShortcut>⌘X</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              کپی <MenubarShortcut>⌘C</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              جای‌گذاری <MenubarShortcut>⌘V</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </Example>
  )
}

function MenubarFormat() {
  return (
    <Example title="قالب">
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>قالب</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              <IconBold
              />
              پررنگ <MenubarShortcut>⌘B</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              <IconItalic
              />
              مورب <MenubarShortcut>⌘I</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              <IconUnderline
              />
              زیرخط <MenubarShortcut>⌘U</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarCheckboxItem checked>خط‌خورده</MenubarCheckboxItem>
            <MenubarCheckboxItem>کد</MenubarCheckboxItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>نمایش</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem>نمایش خط‌کش</MenubarCheckboxItem>
            <MenubarCheckboxItem checked>نمایش شبکه</MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarItem inset>بزرگ‌نمایی</MenubarItem>
            <MenubarItem inset>کوچک‌نمایی</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </Example>
  )
}

function MenubarInsert() {
  return (
    <Example title="درج">
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>درج</MenubarTrigger>
          <MenubarContent>
            <MenubarSub>
              <MenubarSubTrigger>
                <IconPhoto
                />
                رسانه
              </MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>تصویر</MenubarItem>
                <MenubarItem>ویدیو</MenubarItem>
                <MenubarItem>صدا</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem>
              <IconLink
              />
              Link <MenubarShortcut>⌘K</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              <IconTable
              />
              جدول
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>ابزارها</MenubarTrigger>
          <MenubarContent className="w-44">
            <MenubarItem>
              <IconSearch
              />
              یافتن و جایگزینی <MenubarShortcut>⌘F</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              <IconCheck
              />
              غلط‌یابی
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </Example>
  )
}

function MenubarDestructive() {
  return (
    <Example title="Destructive">
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>فایل</MenubarTrigger>
          <MenubarContent className="w-40">
            <MenubarItem>
              <IconFile
              />
              فایل جدید <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              <IconFolder
              />
              باز کردن پوشه
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem variant="destructive">
              <IconTrash
              />
              حذف فایل <MenubarShortcut>⌘⌫</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>حساب کاربری</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              <IconUser
              />
              نمایه
            </MenubarItem>
            <MenubarItem>
              <IconSettings
              />
              تنظیمات
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem variant="destructive">
              <IconLogout
              />
              خروج
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem variant="destructive">
              <IconTrash
              />
              حذف
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </Example>
  )
}

function MenubarInDialog() {
  return (
    <Example title="در Dialog">
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>
          باز کردن Dialog
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>نمونهٔ Menubar</DialogTitle>
            <DialogDescription>
              با Menubar زیر گزینه‌های منو را ببینید.
            </DialogDescription>
          </DialogHeader>
          <Menubar>
            <MenubarMenu>
              <MenubarTrigger>فایل</MenubarTrigger>
              <MenubarContent>
                <MenubarItem>
                  <IconCopy
                  />
                  کپی
                </MenubarItem>
                <MenubarItem>
                  <IconCut
                  />
                  برش
                </MenubarItem>
                <MenubarItem>
                  <IconClipboard
                  />
                  جای‌گذاری
                </MenubarItem>
                <MenubarSeparator />
                <MenubarSub>
                  <MenubarSubTrigger>گزینه‌های بیشتر</MenubarSubTrigger>
                  <MenubarSubContent>
                    <MenubarItem>ذخیرهٔ صفحه...</MenubarItem>
                    <MenubarItem>ساخت میان‌بر...</MenubarItem>
                    <MenubarItem>نام‌گذاری پنجره...</MenubarItem>
                    <MenubarSeparator />
                    <MenubarItem>ابزارهای توسعه‌دهنده</MenubarItem>
                  </MenubarSubContent>
                </MenubarSub>
                <MenubarSeparator />
                <MenubarItem variant="destructive">
                  <IconTrash
                  />
                  حذف
                </MenubarItem>
              </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
              <MenubarTrigger>ویرایش</MenubarTrigger>
              <MenubarContent>
                <MenubarItem>
                  واگرد <MenubarShortcut>⌘Z</MenubarShortcut>
                </MenubarItem>
                <MenubarItem>
                  انجام دوباره <MenubarShortcut>⇧⌘Z</MenubarShortcut>
                </MenubarItem>
              </MenubarContent>
            </MenubarMenu>
          </Menubar>
        </DialogContent>
      </Dialog>
    </Example>
  )
}

function MenubarWithInset() {
  const [showBookmarks, setShowBookmarks] = React.useState(true)
  const [showUrls, setShowUrls] = React.useState(false)
  const [theme, setTheme] = React.useState("system")

  return (
    <Example title="با تورفتگی">
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>نمایش</MenubarTrigger>
          <MenubarContent className="w-44">
            <MenubarGroup>
              <MenubarLabel>اقدام‌ها</MenubarLabel>
              <MenubarItem>
                <IconCopy
                />
                کپی
              </MenubarItem>
              <MenubarItem>
                <IconCut
                />
                برش
              </MenubarItem>
              <MenubarItem inset>جای‌گذاری</MenubarItem>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarGroup>
              <MenubarLabel inset>ظاهر</MenubarLabel>
              <MenubarCheckboxItem
                inset
                checked={showBookmarks}
                onCheckedChange={setShowBookmarks}
              >
                نشانک‌ها
              </MenubarCheckboxItem>
              <MenubarCheckboxItem
                inset
                checked={showUrls}
                onCheckedChange={setShowUrls}
              >
                نشانی کامل
              </MenubarCheckboxItem>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarGroup>
              <MenubarLabel inset>پوسته</MenubarLabel>
              <MenubarRadioGroup value={theme} onValueChange={setTheme}>
                <MenubarRadioItem inset value="light">
                  روشن
                </MenubarRadioItem>
                <MenubarRadioItem inset value="dark">
                  تیره
                </MenubarRadioItem>
                <MenubarRadioItem inset value="system">
                  سیستم
                </MenubarRadioItem>
              </MenubarRadioGroup>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger inset>گزینه‌های بیشتر</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarGroup>
                  <MenubarItem>ذخیرهٔ صفحه...</MenubarItem>
                  <MenubarItem>ساخت میان‌بر...</MenubarItem>
                </MenubarGroup>
              </MenubarSubContent>
            </MenubarSub>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </Example>
  )
}
