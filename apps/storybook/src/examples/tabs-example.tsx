import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button } from "@bonyad/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@bonyad/ui/dropdown-menu"
import { Input } from "@bonyad/ui/input"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@bonyad/ui/tabs"
import { IconAppWindow, IconCode, IconHome, IconSearch, IconSettings, IconDots } from "@tabler/icons-react"

export default function TabsExample() {
  return (
    <ExampleWrapper>
      <TabsBasic />
      <TabsLine />
      <TabsVariantsComparison />
      <TabsDisabled />
      <TabsWithIcons />
      <TabsIconOnly />
      <TabsMultiple />
      <TabsWithContent />
      <TabsLineWithContent />
      <TabsLineDisabled />
      <TabsWithDropdown />
      <TabsVertical />
      <TabsWithInputAndButton />
    </ExampleWrapper>
  )
}

function TabsBasic() {
  return (
    <Example title="پایه">
      <Tabs defaultValue="home">
        <TabsList>
          <TabsTrigger value="home">خانه</TabsTrigger>
          <TabsTrigger value="settings">تنظیمات</TabsTrigger>
        </TabsList>
      </Tabs>
    </Example>
  )
}

function TabsLine() {
  return (
    <Example title="Line">
      <Tabs defaultValue="overview">
        <TabsList variant="line">
          <TabsTrigger value="overview">نمای کلی</TabsTrigger>
          <TabsTrigger value="analytics">تحلیل‌ها</TabsTrigger>
          <TabsTrigger value="reports">گزارش‌ها</TabsTrigger>
        </TabsList>
      </Tabs>
    </Example>
  )
}

function TabsVariantsComparison() {
  return (
    <Example title="چینش گونه‌ها">
      <div className="flex gap-4">
        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">نمای کلی</TabsTrigger>
            <TabsTrigger value="analytics">تحلیل‌ها</TabsTrigger>
          </TabsList>
        </Tabs>
        <Tabs defaultValue="overview">
          <TabsList variant="line">
            <TabsTrigger value="overview">نمای کلی</TabsTrigger>
            <TabsTrigger value="analytics">تحلیل‌ها</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </Example>
  )
}

function TabsDisabled() {
  return (
    <Example title="غیرفعال">
      <Tabs defaultValue="home">
        <TabsList>
          <TabsTrigger value="home">خانه</TabsTrigger>
          <TabsTrigger value="settings" disabled>
            غیرفعال
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </Example>
  )
}

function TabsWithIcons() {
  return (
    <Example title="با آیکن‌ها">
      <Tabs defaultValue="preview">
        <TabsList>
          <TabsTrigger value="preview">
            <IconAppWindow
            />
            پیش‌نمایش
          </TabsTrigger>
          <TabsTrigger value="code">
            <IconCode
            />
            کد
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </Example>
  )
}

function TabsIconOnly() {
  return (
    <Example title="فقط آیکن">
      <Tabs defaultValue="home">
        <TabsList>
          <TabsTrigger value="home">
            <IconHome
            />
          </TabsTrigger>
          <TabsTrigger value="search">
            <IconSearch
            />
          </TabsTrigger>
          <TabsTrigger value="settings">
            <IconSettings
            />
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </Example>
  )
}

function TabsMultiple() {
  return (
    <Example title="چندتایی">
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">نمای کلی</TabsTrigger>
          <TabsTrigger value="analytics">تحلیل‌ها</TabsTrigger>
          <TabsTrigger value="reports">گزارش‌ها</TabsTrigger>
          <TabsTrigger value="settings">تنظیمات</TabsTrigger>
        </TabsList>
      </Tabs>
    </Example>
  )
}

function TabsWithContent() {
  return (
    <Example title="با محتوا">
      <Tabs defaultValue="account">
        <TabsList>
          <TabsTrigger value="account">حساب کاربری</TabsTrigger>
          <TabsTrigger value="password">رمز عبور</TabsTrigger>
          <TabsTrigger value="notifications">اعلان‌ها</TabsTrigger>
        </TabsList>
        <div className="border style-vega:rounded-lg style-vega:p-6 style-nova:rounded-lg style-nova:p-4 style-lyra:rounded-none style-lyra:p-4 style-maia:rounded-xl style-maia:p-6 style-mira:rounded-md style-mira:p-4 style-luma:rounded-xl style-luma:p-6 style-rhea:rounded-xl style-rhea:p-6">
          <TabsContent value="account">
            ترجیحات حساب و اطلاعات نمایه‌تان را مدیریت کنید.
          </TabsContent>
          <TabsContent value="password">
            برای امنیت حساب، رمز عبورتان را عوض کنید.
          </TabsContent>
          <TabsContent value="notifications">
            نحوهٔ دریافت اعلان‌ها و هشدارها را تنظیم کنید.
          </TabsContent>
        </div>
      </Tabs>
    </Example>
  )
}

function TabsLineWithContent() {
  return (
    <Example title="Line با محتوا">
      <Tabs defaultValue="account">
        <TabsList variant="line">
          <TabsTrigger value="account">حساب کاربری</TabsTrigger>
          <TabsTrigger value="password">رمز عبور</TabsTrigger>
          <TabsTrigger value="notifications">اعلان‌ها</TabsTrigger>
        </TabsList>
        <div className="border style-vega:rounded-lg style-vega:p-6 style-nova:rounded-lg style-nova:p-4 style-lyra:rounded-none style-lyra:p-4 style-maia:rounded-xl style-maia:p-6 style-mira:rounded-md style-mira:p-4 style-luma:rounded-xl style-luma:p-6 style-rhea:rounded-xl style-rhea:p-6">
          <TabsContent value="account">
            ترجیحات حساب و اطلاعات نمایه‌تان را مدیریت کنید.
          </TabsContent>
          <TabsContent value="password">
            برای امنیت حساب، رمز عبورتان را عوض کنید.
          </TabsContent>
          <TabsContent value="notifications">
            نحوهٔ دریافت اعلان‌ها و هشدارها را تنظیم کنید.
          </TabsContent>
        </div>
      </Tabs>
    </Example>
  )
}

function TabsLineDisabled() {
  return (
    <Example title="Line غیرفعال">
      <Tabs defaultValue="overview">
        <TabsList variant="line">
          <TabsTrigger value="overview">نمای کلی</TabsTrigger>
          <TabsTrigger value="analytics">تحلیل‌ها</TabsTrigger>
          <TabsTrigger value="reports" disabled>
            گزارش‌ها
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </Example>
  )
}

function TabsWithDropdown() {
  return (
    <Example title="با فهرست کشویی">
      <Tabs defaultValue="overview">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="overview">نمای کلی</TabsTrigger>
            <TabsTrigger value="analytics">تحلیل‌ها</TabsTrigger>
            <TabsTrigger value="reports">گزارش‌ها</TabsTrigger>
          </TabsList>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="ghost" size="icon" className="size-8" />}
            >
              <IconDots
              />
              <span className="sr-only">گزینه‌های بیشتر</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>تنظیمات</DropdownMenuItem>
              <DropdownMenuItem>خروجی گرفتن</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>بایگانی</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="border style-vega:rounded-lg style-vega:p-6 style-nova:rounded-lg style-nova:p-4 style-lyra:rounded-none style-lyra:p-4 style-maia:rounded-xl style-maia:p-6 style-mira:rounded-md style-mira:p-4 style-luma:rounded-xl style-luma:p-6 style-rhea:rounded-xl style-rhea:p-6">
          <TabsContent value="overview">
            شاخص‌های داشبورد و شاخص‌های کلیدی عملکرد را ببینید.
          </TabsContent>
          <TabsContent value="analytics">
            تحلیل‌ها و بینش‌های دقیق دربارهٔ داده‌هایتان.
          </TabsContent>
          <TabsContent value="reports">
            گزارش‌های سفارشی بسازید و ببینید.
          </TabsContent>
        </div>
      </Tabs>
    </Example>
  )
}

function TabsVertical() {
  return (
    <Example title="عمودی">
      <Tabs defaultValue="account" orientation="vertical">
        <TabsList>
          <TabsTrigger value="account">حساب کاربری</TabsTrigger>
          <TabsTrigger value="password">رمز عبور</TabsTrigger>
          <TabsTrigger value="notifications">اعلان‌ها</TabsTrigger>
        </TabsList>
        <div className="border style-vega:rounded-lg style-vega:p-6 style-nova:rounded-lg style-nova:p-4 style-lyra:rounded-none style-lyra:p-4 style-maia:rounded-xl style-maia:p-6 style-mira:rounded-md style-mira:p-4 style-luma:rounded-xl style-luma:p-6 style-rhea:rounded-xl style-rhea:p-6">
          <TabsContent value="account">
            ترجیحات حساب و اطلاعات نمایه‌تان را مدیریت کنید.
          </TabsContent>
          <TabsContent value="password">
            برای امنیت حساب، رمز عبورتان را عوض کنید. رمزی قوی با ترکیب حرف، عدد و نماد انتخاب کنید.
          </TabsContent>
          <TabsContent value="notifications">
            نحوهٔ دریافت اعلان‌ها و هشدارها را تنظیم کنید. انتخاب کنید چه اعلان‌هایی و از چه راهی دریافت شوند.
          </TabsContent>
        </div>
      </Tabs>
    </Example>
  )
}

function TabsWithInputAndButton() {
  return (
    <Example title="با Input و دکمه" containerClassName="col-span-full">
      <Tabs defaultValue="overview" className="mx-auto w-full max-w-lg">
        <div className="flex items-center gap-4">
          <TabsList>
            <TabsTrigger value="overview">نمای کلی</TabsTrigger>
            <TabsTrigger value="analytics">تحلیل‌ها</TabsTrigger>
          </TabsList>
          <div className="ms-auto flex items-center gap-2">
            <Input placeholder="جستجو..." className="w-44" />
            <Button>اقدام</Button>
          </div>
        </div>
        <div className="border style-vega:rounded-lg style-vega:p-6 style-nova:rounded-lg style-nova:p-4 style-lyra:rounded-none style-lyra:p-4 style-maia:rounded-xl style-maia:p-6 style-mira:rounded-md style-mira:p-4 style-luma:rounded-xl style-luma:p-6 style-rhea:rounded-xl style-rhea:p-6">
          <TabsContent value="overview">
            شاخص‌های داشبورد و شاخص‌های کلیدی عملکرد را ببینید.
          </TabsContent>
          <TabsContent value="analytics">
            تحلیل‌ها و بینش‌های دقیق دربارهٔ داده‌هایتان.
          </TabsContent>
          <TabsContent value="reports">
            گزارش‌های سفارشی بسازید و ببینید.
          </TabsContent>
        </div>
      </Tabs>
    </Example>
  )
}
