import {
  Example,
  ExampleWrapper,
} from "./example"
import { Separator } from "@bonyad/ui/separator"

export default function SeparatorExample() {
  return (
    <ExampleWrapper>
      <SeparatorHorizontal />
      <SeparatorVertical />
      <SeparatorVerticalMenu />
      <SeparatorInList />
    </ExampleWrapper>
  )
}

function SeparatorHorizontal() {
  return (
    <Example title="افقی">
      <div className="flex flex-col gap-4 text-sm style-lyra:text-xs/relaxed">
        <div className="flex flex-col gap-1">
          <div className="leading-none font-medium">shadcn/ui</div>
          <div className="text-muted-foreground">
            پایهٔ سیستم طراحی شما
          </div>
        </div>
        <Separator />
        <div>
          مجموعه‌ای از کامپوننت‌های خوش‌طراحی که می‌توانید شخصی‌سازی کنید، گسترش دهید و روی آن بسازید.
        </div>
      </div>
    </Example>
  )
}

function SeparatorVertical() {
  return (
    <Example title="عمودی">
      <div className="flex h-5 items-center gap-4 text-sm style-lyra:text-xs/relaxed">
        <div>وبلاگ</div>
        <Separator orientation="vertical" />
        <div>مستندات</div>
        <Separator orientation="vertical" />
        <div>منبع</div>
      </div>
    </Example>
  )
}

function SeparatorVerticalMenu() {
  return (
    <Example title="منوی عمودی">
      <div className="flex items-center gap-2 text-sm md:gap-4 style-lyra:text-xs/relaxed">
        <div className="flex flex-col gap-1">
          <span className="font-medium">تنظیمات</span>
          <span className="text-xs text-muted-foreground">
            مدیریت ترجیحات
          </span>
        </div>
        <Separator orientation="vertical" />
        <div className="flex flex-col gap-1">
          <span className="font-medium">حساب کاربری</span>
          <span className="text-xs text-muted-foreground">
            نمایه و امنیت
          </span>
        </div>
        <Separator orientation="vertical" />
        <div className="flex flex-col gap-1">
          <span className="font-medium">راهنما</span>
          <span className="text-xs text-muted-foreground">پشتیبانی و مستندات</span>
        </div>
      </div>
    </Example>
  )
}

function SeparatorInList() {
  return (
    <Example title="در فهرست">
      <div className="flex flex-col gap-2 text-sm style-lyra:text-xs/relaxed">
        <dl className="flex items-center justify-between">
          <dt>آیتم ۱</dt>
          <dd className="text-muted-foreground">مقدار ۱</dd>
        </dl>
        <Separator />
        <dl className="flex items-center justify-between">
          <dt>آیتم ۲</dt>
          <dd className="text-muted-foreground">مقدار ۲</dd>
        </dl>
        <Separator />
        <dl className="flex items-center justify-between">
          <dt>آیتم ۳</dt>
          <dd className="text-muted-foreground">مقدار ۳</dd>
        </dl>
      </div>
    </Example>
  )
}
