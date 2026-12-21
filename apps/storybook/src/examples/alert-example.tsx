import {
  Example,
  ExampleWrapper,
} from "./example"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@bonyad/ui/alert"
import { Badge } from "@bonyad/ui/badge"
import { Button } from "@bonyad/ui/button"
import { IconExclamationCircle } from "@tabler/icons-react"

export default function AlertExample() {
  return (
    <ExampleWrapper className="lg:grid-cols-1">
      <AlertExample1 />
      <AlertExample2 />
      <AlertExample3 />
      <AlertExample4 />
    </ExampleWrapper>
  )
}

function AlertExample1() {
  return (
    <Example title="پایه">
      <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
        <Alert>
          <AlertTitle>انجام شد! تغییرات ذخیره شد.</AlertTitle>
        </Alert>
        <Alert>
          <AlertTitle>انجام شد! تغییرات ذخیره شد.</AlertTitle>
          <AlertDescription>
            این هشداری با عنوان و توضیح است.
          </AlertDescription>
        </Alert>
        <Alert>
          <AlertDescription>
            این یکی فقط توضیح دارد. بدون عنوان و آیکن.
          </AlertDescription>
        </Alert>
      </div>
    </Example>
  )
}

function AlertExample2() {
  return (
    <Example title="با آیکن‌ها">
      <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
        <Alert>
          <IconExclamationCircle
          />
          <AlertTitle>
            این یکی را با آیکن، عنوان و یک <a href="#">link</a>.
          </AlertTitle>
        </Alert>
        <Alert>
          <IconExclamationCircle
          />
          <AlertDescription>
            این یکی فقط آیکن و توضیح دارد. بدون عنوان.{" "}
            <a href="#">اما یک پیوند دارد</a> و یک <a href="#">پیوند دوم</a>.
          </AlertDescription>
        </Alert>

        <Alert>
          <IconExclamationCircle
          />
          <AlertTitle>انجام شد! تغییرات ذخیره شد</AlertTitle>
          <AlertDescription>
            این هشداری با آیکن، عنوان و توضیح است.
          </AlertDescription>
        </Alert>
        <Alert>
          <IconExclamationCircle
          />
          <AlertTitle>
            این عنوان هشدار بسیار بلند است تا نشان دهد کامپوننت با متن طولانی چه می‌کند و چطور آن را در چند خط می‌شکند
          </AlertTitle>
        </Alert>
        <Alert>
          <IconExclamationCircle
          />
          <AlertDescription>
            این توضیح هشدار بسیار بلند است تا نشان دهد کامپوننت با متن طولانی چه می‌کند و چطور آن را در چند خط می‌شکند
          </AlertDescription>
        </Alert>
        <Alert>
          <IconExclamationCircle
          />
          <AlertTitle>
            این عنوان هشدار فوق‌العاده بلند است و چند خط را می‌گیرد تا نشان دهد کامپوننت با تیترهای بسیار طولانی، با حفظ خوانایی و شکستن درست خط، چه می‌کند
          </AlertTitle>
          <AlertDescription>
            این هم توضیحی به همان اندازه بلند با جزئیات هشدار است. نشان می‌دهد کامپوننت چطور محتوای زیاد را با حفظ فاصله، چینش و خوانایی در اندازه‌های مختلف صفحه جا می‌دهد، تا تجربهٔ کاربر بدون توجه به طول محتوا یکدست بماند.
          </AlertDescription>
        </Alert>
      </div>
    </Example>
  )
}

function AlertExample3() {
  return (
    <Example title="Destructive">
      <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
        <Alert variant="destructive">
          <IconExclamationCircle
          />
          <AlertTitle>مشکلی پیش آمد!</AlertTitle>
          <AlertDescription>
            نشست شما منقضی شده است. دوباره وارد شوید.
          </AlertDescription>
        </Alert>
        <Alert variant="destructive">
          <IconExclamationCircle
          />
          <AlertTitle>پرداخت شما انجام نشد.</AlertTitle>
          <AlertDescription>
            <p>
              لطفاً تأیید کنید <a href="#">اطلاعات صورت‌حساب</a> و دوباره تلاش کنید.
            </p>
            <ul className="list-inside list-disc">
              <li>اطلاعات کارت را بررسی کنید</li>
              <li>از کافی بودن موجودی مطمئن شوید</li>
              <li>تأیید نشانی صورت‌حساب</li>
            </ul>
          </AlertDescription>
        </Alert>
      </div>
    </Example>
  )
}

function AlertExample4() {
  return (
    <Example title="با اقدام‌ها">
      <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
        <Alert>
          <IconExclamationCircle
          />
          <AlertTitle>ایمیل‌های انتخاب‌شده هرزنامه علامت خوردند.</AlertTitle>
          <AlertAction>
            <Button size="xs">واگرد</Button>
          </AlertAction>
        </Alert>
        <Alert>
          <IconExclamationCircle
          />
          <AlertTitle>ایمیل‌های انتخاب‌شده هرزنامه علامت خوردند.</AlertTitle>
          <AlertDescription>
            این عنوان هشدار بسیار بلند است تا نشان دهد کامپوننت با متن طولانی چه می‌کند.
          </AlertDescription>
          <AlertAction>
            <Badge variant="secondary">Badge</Badge>
          </AlertAction>
        </Alert>
      </div>
    </Example>
  )
}
