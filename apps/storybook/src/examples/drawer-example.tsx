"use client"

import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button } from "@bonyad/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@bonyad/ui/drawer"

const PARAGRAPHS = [
  "تغییرات همزمان با نوشتن ذخیره می‌شود.",
  "ارسال معمولاً بسته به مکان شما و روش ارسالی که انتخاب کرده‌اید، سه تا پنج روز کاری طول می‌کشد.",
  "از ایمیل شما برای اعلان‌های حساب و وضعیت سفارش استفاده می‌کنیم. هر زمان می‌توانید آن را از تنظیمات نمایه تغییر دهید.",
  "احراز هویت دومرحله‌ای یک لایهٔ امنیتی به حسابتان اضافه می‌کند. با فعال بودنش، علاوه بر رمز باید کد برنامهٔ احراز هویت را هم وارد کنید. اگر روش پرداخت یا اطلاعات حساس ذخیره می‌کنید، فعالش کنید.",
  "با ادامه دادن، شرایط استفاده و سیاست حریم خصوصی ما را می‌پذیرید. داده‌های استفاده را برای بهبود محصول، شخصی‌سازی تجربه و رفع مشکلات جمع می‌کنیم. هر زمان می‌توانید داده‌هایتان را از صفحهٔ تنظیمات حساب دریافت یا حذف کنید. سرویس‌های جانبی ممکن است سیاست‌های خودشان را داشته باشند؛ پیش از اتصال آن‌ها را بخوانید.",
  "بازپرداخت ظرف پنج تا ده روز کاری پس از دریافت کالای مرجوعی انجام می‌شود. کالا باید استفاده‌نشده و در بسته‌بندی اصلی باشد. هزینهٔ ارسال بازگردانده نمی‌شود مگر اینکه مرجوعی به‌خاطر خطای ما یا ایراد کالا باشد. پس از تأیید، مبلغ به همان روش پرداخت اولیه برمی‌گردد. اگر با اعتبار فروشگاه پرداخت کرده‌اید، موجودی بلافاصله به حسابتان برمی‌گردد. اگر پس از دو هفته بازپرداخت را دریافت نکردید، با پشتیبانی تماس بگیرید.",
  "آخرین به‌روزرسانی: ۲۱ اسفند ۱۴۰۴.",
  "با طرح حرفه‌ای پروژهٔ نامحدود، پشتیبانی ویژه و تحلیل پیشرفته بگیرید. هر زمان از تنظیمات صورت‌حساب لغو کنید.",
  "هنوز ایمیلتان را تأیید نکرده‌اید. پیوند تأییدی را که هنگام ثبت‌نام فرستادیم در صندوق ورودی پیدا کنید. این پیوند پس از ۲۴ ساعت منقضی می‌شود، ولی می‌توانید از پایین پیوند تازه بخواهید.",
  "درخواست‌های API در طرح رایگان به ۱٬۰۰۰ درخواست در ساعت محدودند. با عبور از این سقف، پاسخ ۴۲۹ با سرآیند Retry-After برمی‌گردد. برای سقف بالاتر و پشتیبانی اختصاصی، طرح پولی بگیرید. اگر نشانی شما وضعیت غیر 2xx برگرداند، ارسال وب‌هوک تا سه بار با فاصلهٔ فزاینده تکرار می‌شود.",
  "روش پرداختی ثبت نشده است.",
  "تیم طراحی ما فصل گذشته پس از گفتگو با چهل‌ودو مشتری، فرایند پرداخت را از نو ساخت. بزرگ‌ترین مشکل، هزینه‌های غیرمنتظره در گام آخر بود؛ برای همین برآورد هزینهٔ ارسال و مالیات را به گام‌های اول بردیم. آزمون‌های اولیه دوازده درصد کاهش در رها کردن سبد خرید نشان می‌دهد. به‌روزرسانی منطقه‌به‌منطقه منتشر می‌شود و تا انتقال حسابتان ممکن است روال قبلی را ببینید.",
]

export default function DrawerExample() {
  return (
    <ExampleWrapper>
      <DrawerDemo />
      <DrawerSwipeHandleExample />
      <DrawerPosition />
      <DrawerCustomWidthAndHeight />
      <DrawerScrollable />
      <DrawerSnapPoints />
      <DrawerNested />
      <DrawerNonModal />
    </ExampleWrapper>
  )
}

function DrawerDemo() {
  return (
    <Example title="نمایشی">
      <div className="flex flex-wrap gap-2">
        <Drawer>
          <DrawerTrigger render={<Button variant="outline" />}>
            باز کردن Drawer
          </DrawerTrigger>
          <DrawerContent>
            <div className="p-4">
              <div className="h-80 w-full bg-muted" />
            </div>
          </DrawerContent>
        </Drawer>
        <Drawer>
          <DrawerTrigger render={<Button variant="outline" />}>
            سرآیند
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>ویرایش نمایه</DrawerTitle>
              <DrawerDescription>
                نمایه‌تان را اینجا ویرایش کنید و در پایان «ذخیره» را بزنید.
              </DrawerDescription>
            </DrawerHeader>
            <div className="p-4">
              <div className="h-80 w-full bg-muted" />
            </div>
          </DrawerContent>
        </Drawer>
        <Drawer>
          <DrawerTrigger render={<Button variant="outline" />}>
            پانویس
          </DrawerTrigger>
          <DrawerContent>
            <div className="p-4">
              <div className="h-80 w-full bg-muted" />
            </div>
            <DrawerFooter>
              <Button>ثبت</Button>
              <DrawerClose render={<Button variant="outline" />}>
                انصراف
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
        <Drawer>
          <DrawerTrigger render={<Button variant="outline" />}>
            سرآیند و پانویس
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>ویرایش نمایه</DrawerTitle>
              <DrawerDescription>
                نمایه‌تان را اینجا ویرایش کنید و در پایان «ذخیره» را بزنید.
              </DrawerDescription>
            </DrawerHeader>
            <div className="p-4">
              <div className="h-80 w-full bg-muted" />
            </div>
            <DrawerFooter>
              <Button>ثبت</Button>
              <DrawerClose render={<Button variant="outline" />}>
                انصراف
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
        <Drawer>
          <DrawerTrigger render={<Button variant="outline" />}>
            لبه‌به‌لبه
          </DrawerTrigger>
          <DrawerContent>
            <div className="h-80 w-full bg-blue-200" />
          </DrawerContent>
        </Drawer>
      </div>
    </Example>
  )
}

function DrawerSwipeHandleExample() {
  return (
    <Example title="دستگیرهٔ کشیدن">
      <div className="flex flex-wrap gap-2">
        {DRAWER_SIDES.map((side) => (
          <Drawer key={side} swipeDirection={side} showSwipeHandle>
            <DrawerTrigger
              render={<Button variant="outline" className="capitalize" />}
            >
              {side}
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle className="capitalize">Drawer</DrawerTitle>
                <DrawerDescription>
                  Drawer با دستگیرهٔ کشیدن.
                </DrawerDescription>
              </DrawerHeader>
              <div className="flex-1 p-4">
                <div className="bg-muted group-data-[swipe-axis=x]/drawer-popup:size-full group-data-[swipe-axis=y]/drawer-popup:h-80 group-data-[swipe-axis=y]/drawer-popup:w-full" />
              </div>
            </DrawerContent>
          </Drawer>
        ))}
      </div>
    </Example>
  )
}

function DrawerCustomWidthAndHeight() {
  return (
    <Example title="پهنا و ارتفاع سفارشی">
      <div className="flex flex-wrap gap-2">
        <Drawer swipeDirection="down">
          <DrawerTrigger render={<Button variant="outline" />}>
            پایین
          </DrawerTrigger>
          <DrawerContent className="data-[swipe-direction=down]:h-64">
            <DrawerHeader>
              <DrawerTitle>کشوی پایین</DrawerTitle>
              <DrawerDescription>
                Drawer با ارتفاع سفارشی.
              </DrawerDescription>
            </DrawerHeader>
            <div className="flex-1 scroll-fade scrollbar-thin overflow-y-auto p-4">
              {Array.from({ length: 10 }).map((_, index) => (
                <p
                  key={index}
                  className="mb-4 leading-normal style-lyra:mb-2 style-lyra:leading-relaxed"
                >
                  {PARAGRAPHS[index % PARAGRAPHS.length]}
                </p>
              ))}
            </div>
            <DrawerFooter>
              <DrawerClose render={<Button variant="outline" />}>
                بستن
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
        <Drawer swipeDirection="up">
          <DrawerTrigger render={<Button variant="outline" />}>
            بالا
          </DrawerTrigger>
          <DrawerContent className="data-[swipe-direction=up]:h-[50vh]">
            <DrawerHeader>
              <DrawerTitle>کشوی بالا</DrawerTitle>
              <DrawerDescription>
                Drawer با ارتفاع سفارشی.
              </DrawerDescription>
            </DrawerHeader>
            <div className="flex-1 scroll-fade overflow-y-auto p-4">
              {Array.from({ length: 10 }).map((_, index) => (
                <p
                  key={index}
                  className="mb-4 leading-normal style-lyra:mb-2 style-lyra:leading-relaxed"
                >
                  {PARAGRAPHS[index % PARAGRAPHS.length]}
                </p>
              ))}
            </div>
            <DrawerFooter>
              <DrawerClose render={<Button variant="outline" />}>
                بستن
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
        <Drawer swipeDirection="left">
          <DrawerTrigger render={<Button variant="outline" />}>
            چپ
          </DrawerTrigger>
          <DrawerContent className="data-[swipe-direction=left]:w-xl">
            <DrawerHeader>
              <DrawerTitle>کشوی چپ</DrawerTitle>
              <DrawerDescription>Drawer با پهنای سفارشی.</DrawerDescription>
            </DrawerHeader>
            <div className="flex-1 scroll-fade overflow-y-auto p-4">
              {Array.from({ length: 10 }).map((_, index) => (
                <p
                  key={index}
                  className="mb-4 leading-normal style-lyra:mb-2 style-lyra:leading-relaxed"
                >
                  {PARAGRAPHS[index % PARAGRAPHS.length]}
                </p>
              ))}
            </div>
            <DrawerFooter>
              <DrawerClose render={<Button variant="outline" />}>
                بستن
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
        <Drawer swipeDirection="right">
          <DrawerTrigger render={<Button variant="outline" />}>
            راست
          </DrawerTrigger>
          <DrawerContent className="data-[swipe-direction=right]:w-xs">
            <DrawerHeader>
              <DrawerTitle>کشوی راست</DrawerTitle>
              <DrawerDescription>Drawer با پهنای سفارشی.</DrawerDescription>
            </DrawerHeader>
            <div className="flex-1 scroll-fade overflow-y-auto p-4">
              {Array.from({ length: 10 }).map((_, index) => (
                <p
                  key={index}
                  className="mb-4 leading-normal style-lyra:mb-2 style-lyra:leading-relaxed"
                >
                  {PARAGRAPHS[index % PARAGRAPHS.length]}
                </p>
              ))}
            </div>
            <DrawerFooter>
              <DrawerClose render={<Button variant="outline" />}>
                بستن
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
    </Example>
  )
}

const DRAWER_SIDES = ["up", "right", "down", "left"] as const

function DrawerPosition() {
  return (
    <Example title="جایگاه">
      <div className="flex flex-wrap gap-2">
        {DRAWER_SIDES.map((side) => (
          <Drawer key={side} swipeDirection={side}>
            <DrawerTrigger
              render={<Button variant="outline" className="capitalize" />}
            >
              {side}
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>جابه‌جایی هدف</DrawerTitle>
                <DrawerDescription>
                  هدف فعالیت روزانه‌تان را تعیین کنید.
                </DrawerDescription>
              </DrawerHeader>
              <div className="flex-1 p-4">
                <div className="bg-muted group-data-[swipe-axis=x]/drawer-popup:size-full group-data-[swipe-axis=y]/drawer-popup:h-80 group-data-[swipe-axis=y]/drawer-popup:w-full" />
              </div>
              <DrawerFooter>
                <Button>ثبت</Button>
                <DrawerClose render={<Button variant="outline" />}>
                  انصراف
                </DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        ))}
      </div>
    </Example>
  )
}

function DrawerScrollable() {
  return (
    <Example title="محتوای پیمایش‌پذیر">
      <div className="flex flex-wrap gap-2">
        {DRAWER_SIDES.map((side) => (
          <Drawer key={side} swipeDirection={side}>
            <DrawerTrigger
              render={<Button variant="outline" className="capitalize" />}
            >
              {side}
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>جابه‌جایی هدف</DrawerTitle>
                <DrawerDescription>
                  هدف فعالیت روزانه‌تان را تعیین کنید.
                </DrawerDescription>
              </DrawerHeader>
              <div className="flex-1 scroll-fade overflow-y-auto p-4">
                {Array.from({ length: 20 }).map((_, index) => (
                  <p
                    key={index}
                    className="mb-4 leading-normal style-lyra:mb-2 style-lyra:leading-relaxed"
                  >
                    {PARAGRAPHS[index % PARAGRAPHS.length]}
                  </p>
                ))}
              </div>
              <DrawerFooter>
                <Button>ثبت</Button>
                <DrawerClose render={<Button variant="outline" />}>
                  انصراف
                </DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        ))}
      </div>
    </Example>
  )
}

const SNAP_POINTS = ["31rem" as const, 1]

function DrawerSnapPoints() {
  return (
    <Example title="نقطه‌های توقف">
      <Drawer snapPoints={SNAP_POINTS} showSwipeHandle>
        <DrawerTrigger render={<Button variant="outline" />}>
          باز کردن Drawer مرحله‌ای
        </DrawerTrigger>
        <DrawerContent className="max-h-[calc(100dvh-1rem)]">
          <DrawerHeader>
            <DrawerTitle>نقطه‌های توقف</DrawerTitle>
            <DrawerDescription>
              کشو را بکشید تا بین نمای کوچک و نمای تقریباً تمام‌قد جابه‌جا شود.
            </DrawerDescription>
          </DrawerHeader>
          <div className="grid flex-1 scroll-fade gap-3 overflow-y-auto p-4">
            {Array.from({ length: 16 }).map((_, index) => (
              <div key={index} className="h-12 bg-muted" />
            ))}
          </div>
        </DrawerContent>
      </Drawer>
    </Example>
  )
}

function DrawerNested() {
  return (
    <Example title="تودرتو">
      <div className="flex flex-wrap gap-2">
        {DRAWER_SIDES.map((side) => (
          <Drawer key={side} swipeDirection={side} showSwipeHandle>
            <DrawerTrigger
              render={<Button variant="outline" className="capitalize" />}
            >
              {side}
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle className="capitalize">{side} drawer</DrawerTitle>
                <DrawerDescription>
                  یک کشوی دیگر از همان سمت باز کنید.
                </DrawerDescription>
              </DrawerHeader>
              <div className="flex-1 p-4">
                <div className="bg-muted group-data-[swipe-axis=x]/drawer-popup:size-full group-data-[swipe-axis=y]/drawer-popup:h-80 group-data-[swipe-axis=y]/drawer-popup:w-full" />
              </div>
              <DrawerFooter>
                <Drawer swipeDirection={side}>
                  <DrawerTrigger render={<Button />}>
                    باز کردن کشوی تودرتو
                  </DrawerTrigger>
                  <DrawerContent>
                    <DrawerHeader>
                      <DrawerTitle>کشوی تودرتو</DrawerTitle>
                      <DrawerDescription>
                        کشوی والد پشت این کشو باز می‌ماند.
                      </DrawerDescription>
                    </DrawerHeader>
                    <div className="flex-1 p-4">
                      <div className="bg-muted group-data-[swipe-axis=x]/drawer-popup:size-full group-data-[swipe-axis=y]/drawer-popup:h-80 group-data-[swipe-axis=y]/drawer-popup:w-full" />
                    </div>
                    <DrawerFooter>
                      <Drawer swipeDirection={side}>
                        <DrawerTrigger render={<Button />}>
                          باز کردن کشوی سوم
                        </DrawerTrigger>
                        <DrawerContent>
                          <DrawerHeader>
                            <DrawerTitle>کشوی سوم</DrawerTitle>
                            <DrawerDescription>
                              این جلوترین کشوی پشته است.
                            </DrawerDescription>
                          </DrawerHeader>
                          <div className="flex-1 p-4">
                            <div className="bg-muted group-data-[swipe-axis=x]/drawer-popup:size-full group-data-[swipe-axis=y]/drawer-popup:h-80 group-data-[swipe-axis=y]/drawer-popup:w-full" />
                          </div>
                          <DrawerFooter>
                            <DrawerClose render={<Button variant="outline" />}>
                              بستن
                            </DrawerClose>
                          </DrawerFooter>
                        </DrawerContent>
                      </Drawer>
                      <DrawerClose render={<Button variant="outline" />}>
                        بستن
                      </DrawerClose>
                    </DrawerFooter>
                  </DrawerContent>
                </Drawer>
                <DrawerClose render={<Button variant="outline" />}>
                  بستن
                </DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        ))}
      </div>
    </Example>
  )
}

function DrawerNonModal() {
  return (
    <Example title="غیرمودال">
      <Drawer modal={false} closeOnOutsidePress={false} swipeDirection="right">
        <DrawerTrigger render={<Button variant="outline" />}>
          غیرمودال
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Drawer غیرمودال</DrawerTitle>
          </DrawerHeader>
          <div className="flex-1 p-4">
            <div className="bg-muted group-data-[swipe-axis=x]/drawer-popup:size-full group-data-[swipe-axis=y]/drawer-popup:h-80 group-data-[swipe-axis=y]/drawer-popup:w-full" />
          </div>
          <DrawerFooter>
            <DrawerClose render={<Button variant="outline" />}>
              بستن
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </Example>
  )
}
