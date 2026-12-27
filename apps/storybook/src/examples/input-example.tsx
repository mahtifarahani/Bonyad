import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button } from "@bonyad/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@bonyad/ui/field"
import { Input } from "@bonyad/ui/input"
import {
  NativeSelect,
  NativeSelectOption,
} from "@bonyad/ui/native-select"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@bonyad/ui/select"

export default function InputExample() {
  return (
    <ExampleWrapper>
      <InputBasic />
      <InputInvalid />
      <InputWithLabel />
      <InputWithDescription />
      <InputDisabled />
      <InputTypes />
      <InputWithSelect />
      <InputWithButton />
      <InputWithNativeSelect />
      <InputForm />
    </ExampleWrapper>
  )
}

function InputBasic() {
  return (
    <Example title="پایه">
      <Input type="email" placeholder="ایمیل" />
    </Example>
  )
}

function InputInvalid() {
  return (
    <Example title="نامعتبر">
      <Input type="text" placeholder="خطا" aria-invalid="true" />
    </Example>
  )
}

function InputWithLabel() {
  return (
    <Example title="با برچسب">
      <Field>
        <FieldLabel htmlFor="input-demo-email">ایمیل</FieldLabel>
        <Input
          id="input-demo-email"
          type="email"
          placeholder="name@example.com"
        />
      </Field>
    </Example>
  )
}

function InputWithDescription() {
  return (
    <Example title="با توضیح">
      <Field>
        <FieldLabel htmlFor="input-demo-username">نام کاربری</FieldLabel>
        <Input
          id="input-demo-username"
          type="text"
          placeholder="نام کاربری را وارد کنید"
        />
        <FieldDescription>
          یک نام کاربری یکتا برای حسابتان انتخاب کنید.
        </FieldDescription>
      </Field>
    </Example>
  )
}

function InputDisabled() {
  return (
    <Example title="غیرفعال">
      <Field>
        <FieldLabel htmlFor="input-demo-disabled">ایمیل</FieldLabel>
        <Input
          id="input-demo-disabled"
          type="email"
          placeholder="ایمیل"
          disabled
        />
      </Field>
    </Example>
  )
}

function InputTypes() {
  return (
    <Example title="انواع ورودی">
      <div className="flex w-full flex-col gap-6">
        <Field>
          <FieldLabel htmlFor="input-demo-password">رمز عبور</FieldLabel>
          <Input
            id="input-demo-password"
            type="password"
            placeholder="رمز عبور"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="input-demo-tel">تلفن</FieldLabel>
          <Input
            id="input-demo-tel"
            type="tel"
            placeholder="+1 (555) 123-4567"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="input-demo-url">نشانی</FieldLabel>
          <Input
            id="input-demo-url"
            type="url"
            placeholder="https://example.com"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="input-demo-search">جستجو</FieldLabel>
          <Input id="input-demo-search" type="search" placeholder="جستجو" />
        </Field>
        <Field>
          <FieldLabel htmlFor="input-demo-number">عدد</FieldLabel>
          <Input id="input-demo-number" type="number" placeholder="123" />
        </Field>
        <Field>
          <FieldLabel htmlFor="input-demo-date">تاریخ</FieldLabel>
          <Input id="input-demo-date" type="date" />
        </Field>
        <Field>
          <FieldLabel htmlFor="input-demo-time">زمان</FieldLabel>
          <Input id="input-demo-time" type="time" />
        </Field>
        <Field>
          <FieldLabel htmlFor="input-demo-file">فایل</FieldLabel>
          <Input id="input-demo-file" type="file" />
        </Field>
      </div>
    </Example>
  )
}

function InputWithSelect() {
  return (
    <Example title="با Select">
      <div className="flex w-full gap-2">
        <Input type="text" placeholder="مبلغ را وارد کنید" className="flex-1" />
        <Select defaultValue="usd">
          <SelectTrigger aria-label="واحد پول" className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="usd">USD</SelectItem>
              <SelectItem value="eur">EUR</SelectItem>
              <SelectItem value="gbp">GBP</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </Example>
  )
}

function InputWithButton() {
  return (
    <Example title="با دکمه">
      <div className="flex w-full gap-2">
        <Input type="search" placeholder="جستجو..." className="flex-1" />
        <Button>جستجو</Button>
      </div>
    </Example>
  )
}

function InputWithNativeSelect() {
  return (
    <Example title="با Native Select">
      <div className="flex w-full gap-2">
        <Input type="tel" placeholder="(555) 123-4567" className="flex-1" />
        <NativeSelect aria-label="کد کشور" defaultValue="+1">
          <NativeSelectOption value="+1">+1</NativeSelectOption>
          <NativeSelectOption value="+44">+44</NativeSelectOption>
          <NativeSelectOption value="+46">+46</NativeSelectOption>
        </NativeSelect>
      </div>
    </Example>
  )
}

function InputForm() {
  return (
    <Example title="فرم">
      <form className="w-full">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="form-name">نام</FieldLabel>
            <Input id="form-name" type="text" placeholder="جواد دهقان" />
          </Field>
          <Field>
            <FieldLabel htmlFor="form-email">ایمیل</FieldLabel>
            <Input
              id="form-email"
              type="email"
              placeholder="john@example.com"
            />
            <FieldDescription>
              ایمیل شما را با هیچ‌کس به اشتراک نمی‌گذاریم.
            </FieldDescription>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor="form-phone">تلفن</FieldLabel>
              <Input
                id="form-phone"
                type="tel"
                placeholder="+1 (555) 123-4567"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="form-country">کشور</FieldLabel>
              <Select defaultValue="us">
                <SelectTrigger id="form-country">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="us">ایالات متحده</SelectItem>
                    <SelectItem value="uk">بریتانیا</SelectItem>
                    <SelectItem value="ca">کانادا</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </div>
          <Field>
            <FieldLabel htmlFor="form-address">نشانی</FieldLabel>
            <Input id="form-address" type="text" placeholder="تهران، خیابان ولیعصر، پلاک ۱۲۳" />
          </Field>
          <Field orientation="horizontal">
            <Button type="button" variant="outline">
              انصراف
            </Button>
            <Button type="submit">ثبت</Button>
          </Field>
        </FieldGroup>
      </form>
    </Example>
  )
}
