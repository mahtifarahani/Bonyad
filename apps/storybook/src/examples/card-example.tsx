import * as React from "react"

import {
  Example,
  ExampleWrapper,
} from "./example"
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@bonyad/ui/avatar"
import { Button } from "@bonyad/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@bonyad/ui/card"
import { Field, FieldGroup, FieldLabel } from "@bonyad/ui/field"
import { Input } from "@bonyad/ui/input"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@bonyad/ui/toggle-group"
import { IconTextCaption, IconPlus } from "@tabler/icons-react"

const spacingOptions = [
  {
    className: "[--card-spacing:--spacing(4)]",
    label: "16px",
    value: "4",
  },
  {
    className: "[--card-spacing:--spacing(5)]",
    label: "20px",
    value: "5",
  },
  {
    className: "[--card-spacing:--spacing(6)]",
    label: "24px",
    value: "6",
  },
  {
    className: "[--card-spacing:--spacing(8)]",
    label: "32px",
    value: "8",
  },
]

export default function CardExample() {
  return (
    <ExampleWrapper>
      <CardDefault />
      <CardSmall />
      <CardContentEdgeToEdge />
      <CardCustomSpacing />
      <CardHeaderWithBorder />
      <CardFooterWithBorder />
      <CardHeaderWithBorderSmall />
      <CardFooterWithBorderSmall />
      <CardWithImage />
      <CardWithImageSmall />
      <CardLogin />
      <CardMeetingNotes />
    </ExampleWrapper>
  )
}

function CardContentEdgeToEdge() {
  return (
    <Example title="محتوای لبه‌به‌لبه">
      <Card className="mx-auto w-full max-w-sm">
        <CardHeader>
          <CardTitle>شرایط استفاده</CardTitle>
          <CardDescription>
            پیش از پذیرفتن توافق، شرایط را بخوانید.
          </CardDescription>
        </CardHeader>
        <CardContent className="-mb-(--card-spacing) px-0">
          <div
            role="region"
            aria-label="شرایط استفاده"
            tabIndex={0}
            className="max-h-48 space-y-4 overflow-y-scroll border-t bg-muted/50 px-(--card-spacing) py-4 text-sm leading-relaxed">
            <p>
              این شرایط بر استفادهٔ شما از فضای کار، از جمله دسترسی به اسناد مشترک، فایل‌های پروژه و ابزارهای همکاری حاکم است.
            </p>
            <p>
              مسئولیت محتوایی که بارگذاری می‌کنید و اطمینان از دسترسی درست تیمتان برای دیدن یا ویرایش آن با شماست.
            </p>
            <p>
              ممکن است با پیشرفت سرویس، امکانات یا محدودیت‌ها را تغییر دهیم. اگر این تغییرات روی روال کارتان اثر جدی داشته باشد، به مدیران فضای کارتان خبر می‌دهیم.
            </p>
            <p>
              با ادامه دادن، می‌پذیرید که اطلاعات ورود حسابتان را امن نگه دارید و از سیاست‌های استفادهٔ سازمانتان پیروی کنید.
            </p>
          </div>
        </CardContent>
        <CardFooter className="justify-end gap-2 border-t [.border-t]:bg-card">
          <Button variant="outline">رد کردن</Button>
          <Button>پذیرفتن</Button>
        </CardFooter>
      </Card>
    </Example>
  )
}

function CardCustomSpacing() {
  const [spacing, setSpacing] = React.useState("4")
  const selectedSpacing = spacingOptions.find(
    (option) => option.value === spacing
  )

  return (
    <Example title="فاصله‌گذاری سفارشی">
      <div className="mx-auto grid w-full max-w-sm gap-4">
        <ToggleGroup
          value={[spacing]}
          onValueChange={(value) => {
            if (value[0]) {
              setSpacing(value[0])
            }
          }}
          variant="outline"
          size="sm"
          className="justify-center"
        >
          {spacingOptions.map((option) => (
            <ToggleGroupItem key={option.value} value={option.value}>
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Card className={selectedSpacing?.className}>
          <CardHeader>
            <CardTitle>سلامت انتشار</CardTitle>
            <CardDescription>
              آمادگی را در همهٔ نشانه‌های عرضه دنبال کنید.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 rounded-lg bg-muted/50 p-3 text-sm style-lyra:rounded-none style-sera:rounded-none">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">بررسی‌ها موفق بود</span>
                <span className="font-medium">24 / 26</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">موانع باز</span>
                <span className="font-medium">۲</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Example>
  )
}

function CardLogin() {
  return (
    <Example title="ورود">
      <Card className="mx-auto w-full max-w-sm">
        <CardHeader>
          <CardTitle>ورود به حساب</CardTitle>
          <CardDescription>
            برای ورود به حساب، ایمیل خود را وارد کنید
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="email">ایمیل</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">رمز عبور</FieldLabel>
                  <a
                    href="#"
                    className="ms-auto inline-block underline-offset-4 hover:underline"
                  >
                    رمز عبور را فراموش کرده‌اید؟
                  </a>
                </div>
                <Input id="password" type="password" required />
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter className="flex-col gap-2">
          <Button type="submit" className="w-full">
            ورود
          </Button>
          <Button variant="outline" className="w-full">
            ورود با گوگل
          </Button>
          <div className="mt-4 text-center">
            حساب کاربری ندارید؟{" "}
            <a href="#" className="underline underline-offset-4">
              ثبت‌نام
            </a>
          </div>
        </CardFooter>
      </Card>
    </Example>
  )
}

function CardMeetingNotes() {
  return (
    <Example title="یادداشت‌های جلسه">
      <Card className="mx-auto w-full max-w-sm">
        <CardHeader>
          <CardTitle>یادداشت‌های جلسه</CardTitle>
          <CardDescription>
            رونوشت جلسه با مشتری.
          </CardDescription>
          <CardAction>
            <Button variant="outline" size="sm">
              <IconTextCaption data-icon="inline-start" />
              رونویسی
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <p>
            مشتری بازطراحی داشبورد را با تمرکز بر نمایش موبایل خواسته است.
          </p>
          <ol className="mt-4 flex list-decimal flex-col gap-2 ps-6">
            <li>ابزارک‌های تحلیلی جدید برای شاخص‌های روزانه و هفتگی</li>
            <li>منوی ناوبری ساده</li>
            <li>پشتیبانی از حالت تیره</li>
            <li>زمان‌بندی: ۶ هفته</li>
            <li>جلسهٔ پیگیری برای سه‌شنبهٔ آینده تنظیم شد</li>
          </ol>
        </CardContent>
        <CardFooter>
          <AvatarGroup>
            <Avatar>
              <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarImage
                src="https://github.com/maxleiter.png"
                alt="@maxleiter"
              />
              <AvatarFallback>LR</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarImage
                src="https://github.com/evilrabbit.png"
                alt="@evilrabbit"
              />
              <AvatarFallback>ER</AvatarFallback>
            </Avatar>
            <AvatarGroupCount>+8</AvatarGroupCount>
          </AvatarGroup>
        </CardFooter>
      </Card>
    </Example>
  )
}

function CardWithImage() {
  return (
    <Example title="با تصویر">
      <Card size="default" className="relative mx-auto w-full max-w-sm pt-0">
        <div className="absolute inset-0 z-30 aspect-video bg-primary opacity-50 mix-blend-color" />
        <img
          src="https://images.unsplash.com/photo-1604076850742-4c7221f3101b?q=80&w=1887&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          alt="Photo by mymind on Unsplash"
          title="Photo by mymind on Unsplash"
          className="relative z-20 aspect-video w-full object-cover brightness-60 grayscale"
        />
        <CardHeader>
          <CardTitle>منظرهٔ زیبا</CardTitle>
          <CardDescription>
            منظره‌ای خیره‌کننده که جوهر زیبایی طبیعت را نشان می‌دهد.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Button className="w-full">
            <IconPlus data-icon="inline-start" />
            دکمه
          </Button>
        </CardFooter>
      </Card>
    </Example>
  )
}

function CardWithImageSmall() {
  return (
    <Example title="با تصویر (کوچک)">
      <Card size="sm" className="relative mx-auto w-full max-w-sm pt-0">
        <div className="absolute inset-0 z-30 aspect-video bg-primary opacity-50 mix-blend-color" />
        <img
          src="https://images.unsplash.com/photo-1604076850742-4c7221f3101b?q=80&w=1887&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          alt="Photo by mymind on Unsplash"
          title="Photo by mymind on Unsplash"
          className="relative z-20 aspect-video w-full object-cover brightness-60 grayscale"
        />
        <CardHeader>
          <CardTitle>منظرهٔ زیبا</CardTitle>
          <CardDescription>
            منظره‌ای خیره‌کننده که جوهر زیبایی طبیعت را نشان می‌دهد.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Button size="sm" className="w-full">
            <IconPlus data-icon="inline-start" />
            دکمه
          </Button>
        </CardFooter>
      </Card>
    </Example>
  )
}

function CardHeaderWithBorder() {
  return (
    <Example title="سرآیند با حاشیه">
      <Card className="mx-auto w-full max-w-sm">
        <CardHeader className="border-b">
          <CardTitle>سرآیند با حاشیه</CardTitle>
          <CardDescription>
            این Card سرآیندی با حاشیهٔ پایین دارد.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>
            سرآیند کلاس border-b دارد و بین سرآیند و محتوا جداکنندهٔ دیداری می‌سازد.
          </p>
        </CardContent>
      </Card>
    </Example>
  )
}

function CardFooterWithBorder() {
  return (
    <Example title="پانویس با حاشیه">
      <Card className="mx-auto w-full max-w-sm">
        <CardContent>
          <p>
            پانویس کلاس border-t دارد و بین محتوا و پانویس جداکنندهٔ دیداری می‌سازد.
          </p>
        </CardContent>
        <CardFooter className="border-t">
          <Button variant="outline" className="w-full">
            پانویس با حاشیه
          </Button>
        </CardFooter>
      </Card>
    </Example>
  )
}

function CardDefault() {
  return (
    <Example title="اندازهٔ پیش‌فرض">
      <Card size="default" className="mx-auto w-full max-w-sm">
        <CardHeader>
          <CardTitle>Card پیش‌فرض</CardTitle>
          <CardDescription>
            این Card اندازهٔ پیش‌فرض دارد.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>
            کامپوننت Card ویژگی size دارد که مقدار پیش‌فرضش &quot;default&quot; با فاصله و اندازهٔ استاندارد است.
          </p>
        </CardContent>
        <CardFooter>
          <Button variant="outline" className="w-full">
            اقدام
          </Button>
        </CardFooter>
      </Card>
    </Example>
  )
}

function CardSmall() {
  return (
    <Example title="اندازهٔ کوچک">
      <Card size="sm" className="mx-auto w-full max-w-sm">
        <CardHeader>
          <CardTitle>Card کوچک</CardTitle>
          <CardDescription>
            این Card اندازهٔ کوچک دارد.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>
            کامپوننت Card ویژگی size دارد که با مقدار &quot;sm&quot; جمع‌وجورتر می‌شود.
          </p>
        </CardContent>
        <CardFooter>
          <Button variant="outline" size="sm" className="w-full">
            اقدام
          </Button>
        </CardFooter>
      </Card>
    </Example>
  )
}

function CardHeaderWithBorderSmall() {
  return (
    <Example title="سرآیند با حاشیه (کوچک)">
      <Card size="sm" className="mx-auto w-full max-w-sm">
        <CardHeader className="border-b">
          <CardTitle>سرآیند با حاشیه</CardTitle>
          <CardDescription>
            این Card کوچک سرآیندی با حاشیهٔ پایین دارد.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>
            سرآیند کلاس border-b دارد و بین سرآیند و محتوا جداکنندهٔ دیداری می‌سازد.
          </p>
        </CardContent>
      </Card>
    </Example>
  )
}

function CardFooterWithBorderSmall() {
  return (
    <Example title="پانویس با حاشیه (کوچک)">
      <Card size="sm" className="mx-auto w-full max-w-sm">
        <CardContent>
          <p>
            پانویس کلاس border-t دارد و بین محتوا و پانویس جداکنندهٔ دیداری می‌سازد.
          </p>
        </CardContent>
        <CardFooter className="border-t">
          <Button variant="outline" size="sm" className="w-full">
            پانویس با حاشیه
          </Button>
        </CardFooter>
      </Card>
    </Example>
  )
}
