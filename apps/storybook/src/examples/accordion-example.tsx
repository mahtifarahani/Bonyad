import {
  Example,
  ExampleWrapper,
} from "./example"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@bonyad/ui/accordion"
import { Button } from "@bonyad/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@bonyad/ui/card"
import { IconArrowUpRight } from "@tabler/icons-react"

export default function AccordionExample() {
  return (
    <ExampleWrapper className="w-full max-w-4xl lg:grid-cols-1 2xl:max-w-4xl 2xl:grid-cols-1">
      <AccordionBasic />
      <AccordionMultiple />
      <AccordionWithBorders />
      <AccordionInCard />
      <AccordionWithDisabled />
    </ExampleWrapper>
  )
}

function AccordionBasic() {
  const items = [
    {
      value: "item-1",
      trigger: "دسترس‌پذیر است؟",
      content: "بله. از الگوی طراحی WAI-ARIA پیروی می‌کند.",
    },
    {
      value: "item-2",
      trigger: "سبک‌دهی شده است؟",
      content:
        "بله. سبک‌های پیش‌فرضی دارد که با بقیهٔ کامپوننت‌ها هماهنگ است.",
    },
    {
      value: "item-3",
      trigger: "پویانمایی دارد؟",
      content:
        "بله. به‌طور پیش‌فرض پویانمایی دارد، ولی می‌توانید خاموشش کنید.",
    },
  ]

  return (
    <Example title="پایه">
      <Accordion className="mx-auto max-w-lg">
        {items.map((item) => (
          <AccordionItem key={item.value} value={item.value}>
            <AccordionTrigger>{item.trigger}</AccordionTrigger>
            <AccordionContent>{item.content}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Example>
  )
}

function AccordionMultiple() {
  const items = [
    {
      value: "item-1",
      trigger:
        "مهم‌ترین نکته‌ها در پیاده‌سازی یک سامانهٔ احراز هویت جامع سازمانی چیست؟",
      content:
        "پیاده‌سازی یک سامانهٔ احراز هویت سازمانی پایدار به دقت در چند جنبه نیاز دارد: ذخیرهٔ امن رمزها، احراز هویت چندمرحله‌ای، مدیریت نشست، اتصال OAuth2 و SSO، بازرسی‌های امنیتی منظم، محدودسازی نرخ درخواست برای جلوگیری از حملهٔ جست‌وجوی فراگیر، و نگه‌داری گزارش‌های دقیق. مقیاس‌پذیری، کارایی و رعایت قوانین حفاظت از داده هم باید در نظر گرفته شود.",
    },
    {
      value: "item-2",
      trigger:
        "معماری سیستم‌های توزیع‌شدهٔ مدرن، سازگاری نهایی و همگام‌سازی داده بین چند منطقه را چگونه مدیریت می‌کند؟",
      content:
        "سیستم‌های توزیع‌شدهٔ مدرن برای حفظ سازگاری داده بین مناطق از راهبردهای گوناگونی استفاده می‌کنند؛ مانند CRDT، ساعت‌های برداری و پروتکل‌های شایعه. این سیستم‌ها ممکن است الگوی رویدادمحور را پیاده کنند، از صف پیام برای به‌روزرسانی ناهمگام بهره ببرند و راهبردهای پیچیدهٔ حل تعارض به کار گیرند. راه‌حل‌هایی مثل DynamoDB و Spanner رویکردهای متفاوتی را نشان می‌دهند که میان سازگاری، دسترس‌پذیری و تحمل تقسیم، بر پایهٔ قضیهٔ CAP، توازن برقرار می‌کنند.",
    },
  ]

  return (
    <Example title="چندتایی">
      <Accordion multiple className="mx-auto max-w-lg">
        {items.map((item) => (
          <AccordionItem key={item.value} value={item.value}>
            <AccordionTrigger>{item.trigger}</AccordionTrigger>
            <AccordionContent>{item.content}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Example>
  )
}

function AccordionWithBorders() {
  const items = [
    {
      value: "billing",
      trigger: "صورت‌حساب چطور کار می‌کند؟",
      content:
        "طرح‌های اشتراک ماهانه و سالانه داریم. هزینه در آغاز هر دوره دریافت می‌شود و هر زمان می‌توانید لغو کنید. همهٔ طرح‌ها پشتیبان‌گیری خودکار، پشتیبانی شبانه‌روزی و اعضای نامحدود دارند. هزینهٔ پنهان یا راه‌اندازی هم در کار نیست.",
    },
    {
      value: "security",
      trigger: "داده‌هایم امن است؟",
      content:
        "بله. از رمزنگاری سرتاسری، استاندارد SOC 2 و بازرسی‌های امنیتی منظم استفاده می‌کنیم. همهٔ داده‌ها هنگام ذخیره و انتقال با پروتکل‌های استاندارد رمز می‌شوند. احراز هویت دومرحله‌ای و ورود یکپارچه هم برای مشتریان سازمانی فراهم است.",
    },
    {
      value: "integration",
      trigger: "از چه اتصال‌هایی پشتیبانی می‌کنید؟",
      content: (
        <>
          <p>
            با بیش از ۵۰۰ ابزار محبوب مثل Slack، Zapier، Salesforce و HubSpot یکپارچه می‌شویم. با REST API و وب‌هوک‌ها هم می‌توانید اتصال سفارشی بسازید.{" "}
          </p>
          <p>
            مستندات API ما نمونه‌کد به بیش از ۱۰ زبان برنامه‌نویسی دارد.
          </p>
        </>
      ),
    },
  ]

  return (
    <Example title="با حاشیه">
      <Accordion className="mx-auto max-w-lg style-vega:gap-2 style-nova:gap-2 style-lyra:gap-2">
        {items.map((item) => (
          <AccordionItem
            key={item.value}
            value={item.value}
            className="style-vega:rounded-lg style-vega:border style-nova:rounded-lg style-nova:border style-lyra:border"
          >
            <AccordionTrigger className="font-medium style-vega:px-4 style-vega:text-sm style-nova:px-2.5 style-nova:text-sm style-lyra:px-2 style-lyra:text-xs style-maia:text-sm style-mira:text-xs style-luma:text-sm">
              {item.trigger}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground style-vega:px-4 style-nova:px-2.5 style-nova:text-sm style-lyra:px-2 style-lyra:text-xs style-maia:px-0 style-mira:px-0 style-luma:px-0">
              {item.content}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Example>
  )
}

function AccordionInCard() {
  const items = [
    {
      value: "plans",
      trigger: "چه طرح‌های اشتراکی دارید؟",
      content: (
        <>
          <p>
            We offer three subscription tiers: Starter ($9/month), Professional
            ($29/month), and Enterprise ($99/month). Each plan includes
            increasing storage limits, API access, priority support, and team
            collaboration features.
          </p>
          <p>
            <a href="#">پرداخت سالانه هم ممکن است</a> با ۲۰٪ تخفیف. همهٔ طرح‌ها ۱۴ روز آزمایش رایگان بدون نیاز به کارت بانکی دارند.
          </p>
          <Button size="sm">
            دیدن طرح‌ها
            <IconArrowUpRight
            />
          </Button>
        </>
      ),
    },
    {
      value: "billing",
      trigger: "صورت‌حساب چطور کار می‌کند؟",
      content: (
        <>
          <p>
            صورت‌حساب در آغاز هر دوره خودکار صادر می‌شود. همهٔ کارت‌های بانکی و برای مشتریان سازمانی انتقال بانکی پذیرفته می‌شود.
          </p>
          <p>
            پس از هر پرداخت، فاکتور با ایمیل برایتان فرستاده می‌شود. روش پرداخت یا اطلاعات صورت‌حساب را هر زمان در تنظیمات حساب عوض کنید. پرداخت ناموفق خودکار دوباره تلاش می‌شود و با ایمیل اطلاع داده می‌شود.
          </p>
        </>
      ),
    },
    {
      value: "upgrade",
      trigger: "می‌توانم طرحم را ارتقا یا کاهش دهم؟",
      content: (
        <>
          <p>
            بله، هر زمان می‌توانید طرحتان را عوض کنید. با ارتقا، هزینهٔ باقی‌ماندهٔ دوره به نسبت دریافت می‌شود و بلافاصله به امکانات جدید دسترسی پیدا می‌کنید.
          </p>
          <p>
            با کاهش طرح، تغییر از پایان دورهٔ فعلی اعمال می‌شود و تا آن زمان به امکانات ویژه دسترسی دارید. برای کاهش طرح بازپرداختی نیست.
          </p>
        </>
      ),
    },
    {
      value: "cancel",
      trigger: "چطور اشتراکم را لغو کنم؟",
      content: (
        <>
          <p>
            هر زمان می‌توانید اشتراکتان را از تنظیمات حساب لغو کنید. هزینه یا جریمه‌ای ندارد و دسترسی‌تان تا پایان دورهٔ فعلی ادامه دارد.
          </p>
          <p>
            پس از لغو، داده‌هایتان ۳۰ روز نگه داشته می‌شود تا اگر خواستید برگردید. پیش یا پس از لغو می‌توانید همهٔ داده‌ها را دریافت کنید. خوشحال می‌شویم دلیل رفتنتان را بدانیم.
          </p>
        </>
      ),
    },
    {
      value: "refund",
      trigger: "سیاست بازپرداخت شما چیست؟",
      content: (
        <>
          <p>
            برای اشتراک‌های جدید ۳۰ روز ضمانت بازگشت پول داریم. اگر در ۳۰ روز اول راضی نبودید، برای بازپرداخت کامل با پشتیبانی تماس بگیرید.
          </p>
          <p>
            پس از ۳۰ روز، برای بخشی از دورهٔ صورت‌حساب بازپرداختی نداریم، ولی هر زمان می‌توانید لغو کنید تا هزینهٔ بعدی گرفته نشود. شرایط بازپرداخت مشتریان سازمانی در قراردادشان آمده است.
          </p>
        </>
      ),
    },
  ]

  return (
    <Example title="در Card">
      <Card className="mx-auto w-full max-w-lg gap-4">
        <CardHeader>
          <CardTitle>اشتراک و صورت‌حساب</CardTitle>
          <CardDescription>
            پرسش‌های رایج دربارهٔ حساب، طرح‌ها و پرداخت‌ها
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion
            multiple
            defaultValue={["plans"]}
            className="style-maia:rounded-md style-mira:rounded-md"
          >
            {items.map((item) => (
              <AccordionItem key={item.value} value={item.value}>
                <AccordionTrigger>{item.trigger}</AccordionTrigger>
                <AccordionContent>{item.content}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </Example>
  )
}

function AccordionWithDisabled() {
  const items = [
    {
      value: "item-1",
      trigger: "آیا به سابقهٔ حسابم دسترسی دارم؟",
      content:
        "بله، سابقهٔ کامل حسابتان شامل تراکنش‌ها، تغییرات طرح و درخواست‌های پشتیبانی در بخش سابقهٔ حساب داشبورد در دسترس است.",
      disabled: false,
    },
    {
      value: "item-2",
      trigger: "اطلاعات امکانات ویژه",
      content:
        "این بخش دربارهٔ امکانات ویژه است. برای دسترسی، طرحتان را ارتقا دهید.",
      disabled: true,
    },
    {
      value: "item-3",
      trigger: "چطور نشانی ایمیلم را عوض کنم؟",
      content:
        "می‌توانید ایمیلتان را در تنظیمات حساب عوض کنید. برای تأیید، ایمیلی به نشانی جدید فرستاده می‌شود.",
      disabled: false,
    },
  ]

  return (
    <Example title="با غیرفعال">
      <Accordion className="mx-auto max-w-lg overflow-hidden border style-vega:rounded-lg style-nova:rounded-lg style-lyra:rounded-none style-maia:rounded-lg style-mira:rounded-lg style-luma:rounded-xl">
        {items.map((item) => (
          <AccordionItem
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            className="p-1 data-open:bg-muted/50"
          >
            <AccordionTrigger className="style-vega:px-4 style-nova:px-2.5 style-lyra:px-2">
              {item.trigger}
            </AccordionTrigger>
            <AccordionContent className="style-vega:px-4 style-nova:px-2.5 style-lyra:px-2">
              {item.content}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Example>
  )
}
