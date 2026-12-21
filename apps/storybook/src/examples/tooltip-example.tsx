"use client"

import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button } from "@bonyad/ui/button"
import { Kbd } from "@bonyad/ui/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@bonyad/ui/tooltip"
import { IconInfoCircle, IconDeviceFloppy } from "@tabler/icons-react"

export default function TooltipExample() {
  return (
    <ExampleWrapper>
      <TooltipBasic />
      <TooltipSides />
      <TooltipWithIcon />
      <TooltipLongContent />
      <TooltipDisabled />
      <TooltipWithKeyboard />
      <TooltipOnLink />
      <TooltipFormatted />
    </ExampleWrapper>
  )
}

function TooltipBasic() {
  return (
    <Example title="پایه">
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" className="w-fit" />}>
          نمایش Tooltip
        </TooltipTrigger>
        <TooltipContent>
          <p>افزودن به کتابخانه</p>
        </TooltipContent>
      </Tooltip>
    </Example>
  )
}

function TooltipSides() {
  return (
    <Example title="سمت‌ها">
      <div className="flex flex-wrap gap-2">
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
          <Tooltip key={side}>
            <TooltipTrigger
              render={<Button variant="outline" className="w-fit capitalize" />}
            >
              {side.replace("-", " ")}
            </TooltipTrigger>
            <TooltipContent side={side}>
              <p>افزودن به کتابخانه</p>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </Example>
  )
}

function TooltipWithIcon() {
  return (
    <Example title="با آیکن">
      <Tooltip>
        <TooltipTrigger render={<Button variant="ghost" size="icon" />}>
          <IconInfoCircle
          />
          <span className="sr-only">اطلاعات</span>
        </TooltipTrigger>
        <TooltipContent>
          <p>اطلاعات تکمیلی</p>
        </TooltipContent>
      </Tooltip>
    </Example>
  )
}

function TooltipLongContent() {
  return (
    <Example title="محتوای طولانی">
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" className="w-fit" />}>
          نمایش Tooltip
        </TooltipTrigger>
        <TooltipContent>
          برای آشنایی بیشتر مستندات را ببینید. اگر پرسشی دارید با ما در تماس باشید.
        </TooltipContent>
      </Tooltip>
    </Example>
  )
}

function TooltipDisabled() {
  return (
    <Example title="غیرفعال">
      <Tooltip>
        <TooltipTrigger render={<span className="inline-block w-fit" />}>
          <Button variant="outline" disabled>
            غیرفعال
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>این امکان فعلاً در دسترس نیست</p>
        </TooltipContent>
      </Tooltip>
    </Example>
  )
}

function TooltipWithKeyboard() {
  return (
    <Example title="با میان‌بر صفحه‌کلید">
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" size="icon-sm" />}>
          <IconDeviceFloppy
          />
        </TooltipTrigger>
        <TooltipContent>
          ذخیرهٔ تغییرات <Kbd>S</Kbd>
        </TooltipContent>
      </Tooltip>
    </Example>
  )
}

function TooltipOnLink() {
  return (
    <Example title="روی پیوند">
      <Tooltip>
        <TooltipTrigger
          render={
            <a
              href="#"
              className="w-fit text-sm text-primary underline-offset-4 hover:underline"
              onClick={(e) => e.preventDefault()}
            />
          }
        >
          بیشتر بدانید
        </TooltipTrigger>
        <TooltipContent>
          <p>برای خواندن مستندات کلیک کنید</p>
        </TooltipContent>
      </Tooltip>
    </Example>
  )
}

function TooltipFormatted() {
  return (
    <Example title="محتوای قالب‌بندی‌شده">
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" className="w-fit" />}>
          وضعیت
        </TooltipTrigger>
        <TooltipContent>
          <div className="flex flex-col gap-1">
            <p className="font-semibold">فعال</p>
            <p className="text-xs opacity-80">آخرین به‌روزرسانی ۲ ساعت پیش</p>
          </div>
        </TooltipContent>
      </Tooltip>
    </Example>
  )
}
