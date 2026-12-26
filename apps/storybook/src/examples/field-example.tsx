"use client"

import { useState } from "react"
import { REGEXP_ONLY_DIGITS } from "@bonyad/ui/input-otp"

import {
  Example,
  ExampleWrapper,
} from "./example"
import { Badge } from "@bonyad/ui/badge"
import { Checkbox } from "@bonyad/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@bonyad/ui/field"
import { Input } from "@bonyad/ui/input"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@bonyad/ui/input-otp"
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "@bonyad/ui/native-select"
import { RadioGroup, RadioGroupItem } from "@bonyad/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@bonyad/ui/select"
import { Slider } from "@bonyad/ui/slider"
import { Switch } from "@bonyad/ui/switch"
import { Textarea } from "@bonyad/ui/textarea"

export default function FieldExample() {
  return (
    <ExampleWrapper>
      <InputFields />
      <TextareaFields />
      <SelectFields />
      <CheckboxFields />
      <RadioFields />
      <SwitchFields />
      <SliderFields />
      <NativeSelectFields />
      <InputOTPFields />
      <HorizontalFields />
    </ExampleWrapper>
  )
}

function InputFields() {
  return (
    <Example title="فیلدهای ورودی">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="input-basic">Input پایه</FieldLabel>
          <Input id="input-basic" placeholder="متن را وارد کنید" />
        </Field>
        <Field>
          <FieldLabel htmlFor="input-with-desc">
            Input با توضیح
          </FieldLabel>
          <Input id="input-with-desc" placeholder="نام کاربری را وارد کنید" />
          <FieldDescription>
            یک نام کاربری یکتا برای حسابتان انتخاب کنید.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="input-desc-first">نشانی ایمیل</FieldLabel>
          <FieldDescription>
            ایمیل شما را با هیچ‌کس به اشتراک نمی‌گذاریم.
          </FieldDescription>
          <Input
            id="input-desc-first"
            type="email"
            placeholder="email@example.com"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="input-required">
            فیلد الزامی <span className="text-destructive">*</span>
          </FieldLabel>
          <Input
            id="input-required"
            placeholder="این فیلد الزامی است"
            required
          />
          <FieldDescription>این فیلد باید پر شود.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="input-disabled">Input غیرفعال</FieldLabel>
          <Input id="input-disabled" placeholder="ویرایش‌پذیر نیست" disabled />
          <FieldDescription>این فیلد اکنون غیرفعال است.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="input-badge">
            Input با Badge{" "}
            <Badge variant="secondary" className="ms-auto">
              پیشنهادی
            </Badge>
          </FieldLabel>
          <Input id="input-badge" placeholder="مقدار را وارد کنید" />
        </Field>
        <Field data-invalid>
          <FieldLabel htmlFor="input-invalid">Input نامعتبر</FieldLabel>
          <Input
            id="input-invalid"
            placeholder="این فیلد خطا دارد"
            aria-invalid
          />
          <FieldDescription>
            این فیلد خطای اعتبارسنجی دارد.
          </FieldDescription>
        </Field>
        <Field data-disabled>
          <FieldLabel htmlFor="input-disabled-field">فیلد غیرفعال</FieldLabel>
          <Input id="input-disabled-field" placeholder="ویرایش‌پذیر نیست" disabled />
          <FieldDescription>این فیلد اکنون غیرفعال است.</FieldDescription>
        </Field>
      </FieldGroup>
    </Example>
  )
}

function TextareaFields() {
  return (
    <Example title="فیلدهای Textarea">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="textarea-basic">Textarea پایه</FieldLabel>
          <Textarea id="textarea-basic" placeholder="پیامتان را بنویسید" />
        </Field>
        <Field>
          <FieldLabel htmlFor="textarea-comments">دیدگاه‌ها</FieldLabel>
          <Textarea
            id="textarea-comments"
            placeholder="نظرتان را بنویسید..."
            className="min-h-[100px]"
          />
          <FieldDescription>حداکثر ۵۰۰ نویسه مجاز است.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="textarea-bio">دربارهٔ من</FieldLabel>
          <FieldDescription>
            در چند جمله از خودتان بگویید.
          </FieldDescription>
          <Textarea
            id="textarea-bio"
            placeholder="من یک ... هستم"
            className="min-h-[120px]"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="textarea-desc-after">پیام</FieldLabel>
          <Textarea id="textarea-desc-after" placeholder="پیامتان را بنویسید" />
          <FieldDescription>
            پیامتان را آن‌قدر بلند بنویسید که چیدمان آزموده شود.
          </FieldDescription>
        </Field>
        <Field data-invalid>
          <FieldLabel htmlFor="textarea-invalid">Textarea نامعتبر</FieldLabel>
          <Textarea
            id="textarea-invalid"
            placeholder="این فیلد خطا دارد"
            aria-invalid
          />
          <FieldDescription>
            این فیلد خطای اعتبارسنجی دارد.
          </FieldDescription>
        </Field>
        <Field data-disabled>
          <FieldLabel htmlFor="textarea-disabled-field">
            فیلد غیرفعال
          </FieldLabel>
          <Textarea
            id="textarea-disabled-field"
            placeholder="ویرایش‌پذیر نیست"
            disabled
          />
          <FieldDescription>این فیلد اکنون غیرفعال است.</FieldDescription>
        </Field>
      </FieldGroup>
    </Example>
  )
}

function SelectFields() {
  const basicItems = [
    { label: "یک گزینه انتخاب کنید", value: null },
    { label: "گزینهٔ ۱", value: "option1" },
    { label: "گزینهٔ ۲", value: "option2" },
    { label: "گزینهٔ ۳", value: "option3" },
  ]
  const countryItems = [
    { label: "کشورتان را انتخاب کنید", value: null },
    { label: "ایالات متحده", value: "us" },
    { label: "بریتانیا", value: "uk" },
    { label: "کانادا", value: "ca" },
  ]
  const timezoneItems = [
    { label: "انتخاب منطقهٔ زمانی", value: null },
    { label: "UTC", value: "utc" },
    { label: "وقت شرقی آمریکا", value: "est" },
    { label: "وقت اقیانوس آرام", value: "pst" },
  ]
  const invalidItems = [
    { label: "این فیلد خطا دارد", value: null },
    { label: "گزینهٔ ۱", value: "option1" },
    { label: "گزینهٔ ۲", value: "option2" },
    { label: "گزینهٔ ۳", value: "option3" },
  ]
  const disabledItems = [
    { label: "انتخاب‌پذیر نیست", value: null },
    { label: "گزینهٔ ۱", value: "option1" },
    { label: "گزینهٔ ۲", value: "option2" },
    { label: "گزینهٔ ۳", value: "option3" },
  ]

  return (
    <Example title="فیلدهای Select">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="select-basic">Select پایه</FieldLabel>
          <Select items={basicItems}>
            <SelectTrigger id="select-basic">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {basicItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="select-country">کشور</FieldLabel>
          <Select items={countryItems}>
            <SelectTrigger id="select-country">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {countryItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldDescription>
            کشوری را که اکنون در آن زندگی می‌کنید انتخاب کنید.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="select-timezone">منطقهٔ زمانی</FieldLabel>
          <FieldDescription>
            برای زمان‌بندی دقیق، منطقهٔ زمانی خود را انتخاب کنید.
          </FieldDescription>
          <Select items={timezoneItems}>
            <SelectTrigger id="select-timezone">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {timezoneItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <Field data-invalid>
          <FieldLabel htmlFor="select-invalid">Select نامعتبر</FieldLabel>
          <Select items={invalidItems}>
            <SelectTrigger id="select-invalid" aria-invalid>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {invalidItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldDescription>
            این فیلد خطای اعتبارسنجی دارد.
          </FieldDescription>
        </Field>
        <Field data-disabled>
          <FieldLabel htmlFor="select-disabled-field">
            فیلد غیرفعال
          </FieldLabel>
          <Select items={disabledItems} disabled>
            <SelectTrigger id="select-disabled-field">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {disabledItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldDescription>این فیلد اکنون غیرفعال است.</FieldDescription>
        </Field>
      </FieldGroup>
    </Example>
  )
}

function NativeSelectFields() {
  return (
    <Example title="فیلدهای Native Select">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="native-select-basic">
            Native Select پایه
          </FieldLabel>
          <NativeSelect id="native-select-basic">
            <NativeSelectOption value="">یک گزینه انتخاب کنید</NativeSelectOption>
            <NativeSelectOption value="option1">گزینهٔ ۱</NativeSelectOption>
            <NativeSelectOption value="option2">گزینهٔ ۲</NativeSelectOption>
            <NativeSelectOption value="option3">گزینهٔ ۳</NativeSelectOption>
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel htmlFor="native-select-country">کشور</FieldLabel>
          <NativeSelect id="native-select-country">
            <NativeSelectOption value="">
              کشورتان را انتخاب کنید
            </NativeSelectOption>
            <NativeSelectOption value="us">ایالات متحده</NativeSelectOption>
            <NativeSelectOption value="uk">بریتانیا</NativeSelectOption>
            <NativeSelectOption value="ca">کانادا</NativeSelectOption>
          </NativeSelect>
          <FieldDescription>
            کشوری را که اکنون در آن زندگی می‌کنید انتخاب کنید.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="native-select-timezone">منطقهٔ زمانی</FieldLabel>
          <FieldDescription>
            برای زمان‌بندی دقیق، منطقهٔ زمانی خود را انتخاب کنید.
          </FieldDescription>
          <NativeSelect id="native-select-timezone">
            <NativeSelectOption value="">انتخاب منطقهٔ زمانی</NativeSelectOption>
            <NativeSelectOption value="utc">UTC</NativeSelectOption>
            <NativeSelectOption value="est">وقت شرقی آمریکا</NativeSelectOption>
            <NativeSelectOption value="pst">وقت اقیانوس آرام</NativeSelectOption>
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel htmlFor="native-select-grouped">
            گزینه‌های گروه‌بندی‌شده
          </FieldLabel>
          <NativeSelect id="native-select-grouped">
            <NativeSelectOption value="">یک منطقه انتخاب کنید</NativeSelectOption>
            <NativeSelectOptGroup label="آمریکای شمالی">
              <NativeSelectOption value="us">ایالات متحده</NativeSelectOption>
              <NativeSelectOption value="ca">کانادا</NativeSelectOption>
              <NativeSelectOption value="mx">مکزیک</NativeSelectOption>
            </NativeSelectOptGroup>
            <NativeSelectOptGroup label="اروپا">
              <NativeSelectOption value="uk">بریتانیا</NativeSelectOption>
              <NativeSelectOption value="fr">فرانسه</NativeSelectOption>
              <NativeSelectOption value="de">آلمان</NativeSelectOption>
            </NativeSelectOptGroup>
          </NativeSelect>
          <FieldDescription>
            Native Select با گزینه‌های گروه‌بندی‌شده (optgroup).
          </FieldDescription>
        </Field>
        <Field data-invalid>
          <FieldLabel htmlFor="native-select-invalid">
            Native Select نامعتبر
          </FieldLabel>
          <NativeSelect id="native-select-invalid" aria-invalid>
            <NativeSelectOption value="">
              این فیلد خطا دارد
            </NativeSelectOption>
            <NativeSelectOption value="option1">گزینهٔ ۱</NativeSelectOption>
            <NativeSelectOption value="option2">گزینهٔ ۲</NativeSelectOption>
            <NativeSelectOption value="option3">گزینهٔ ۳</NativeSelectOption>
          </NativeSelect>
          <FieldDescription>
            این فیلد خطای اعتبارسنجی دارد.
          </FieldDescription>
        </Field>
        <Field data-disabled>
          <FieldLabel htmlFor="native-select-disabled-field">
            فیلد غیرفعال
          </FieldLabel>
          <NativeSelect id="native-select-disabled-field" disabled>
            <NativeSelectOption value="">انتخاب‌پذیر نیست</NativeSelectOption>
            <NativeSelectOption value="option1">گزینهٔ ۱</NativeSelectOption>
            <NativeSelectOption value="option2">گزینهٔ ۲</NativeSelectOption>
            <NativeSelectOption value="option3">گزینهٔ ۳</NativeSelectOption>
          </NativeSelect>
          <FieldDescription>این فیلد اکنون غیرفعال است.</FieldDescription>
        </Field>
      </FieldGroup>
    </Example>
  )
}

function CheckboxFields() {
  return (
    <Example title="فیلدهای Checkbox">
      <FieldGroup>
        <Field orientation="horizontal">
          <Checkbox id="checkbox-basic" defaultChecked />
          <FieldLabel htmlFor="checkbox-basic">
            شرایط و قوانین را می‌پذیرم
          </FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <FieldLabel htmlFor="checkbox-right">
            شرایط و قوانین را می‌پذیرم
          </FieldLabel>
          <Checkbox id="checkbox-right" />
        </Field>
        <Field orientation="horizontal">
          <Checkbox id="checkbox-with-desc" />
          <FieldContent>
            <FieldLabel htmlFor="checkbox-with-desc">
              عضویت در خبرنامه
            </FieldLabel>
            <FieldDescription>
              هر هفته از امکانات جدید و پیشنهادها باخبر شوید.
            </FieldDescription>
          </FieldContent>
        </Field>
        <FieldLabel htmlFor="checkbox-with-title">
          <Field orientation="horizontal">
            <Checkbox id="checkbox-with-title" />
            <FieldContent>
              <FieldTitle>فعال کردن اثر انگشت</FieldTitle>
              <FieldDescription>
                اثر انگشت را فعال کنید تا دستگاه سریع باز شود.
              </FieldDescription>
            </FieldContent>
          </Field>
        </FieldLabel>
        <FieldSet>
          <FieldLegend variant="label">ترجیحات</FieldLegend>
          <FieldDescription>
            هر کدام که صدق می‌کند انتخاب کنید تا تجربه‌تان شخصی شود.
          </FieldDescription>
          <FieldGroup className="gap-3">
            <Field orientation="horizontal">
              <Checkbox id="pref-dark" />
              <FieldLabel htmlFor="pref-dark">حالت تیره</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <Checkbox id="pref-compact" />
              <FieldLabel htmlFor="pref-compact">نمای فشرده</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <Checkbox id="pref-notifications" />
              <FieldLabel htmlFor="pref-notifications">
                فعال کردن اعلان‌ها
              </FieldLabel>
            </Field>
          </FieldGroup>
        </FieldSet>
        <Field data-invalid orientation="horizontal">
          <Checkbox id="checkbox-invalid" aria-invalid />
          <FieldLabel htmlFor="checkbox-invalid">گزینهٔ نامعتبر</FieldLabel>
        </Field>
        <Field data-disabled orientation="horizontal">
          <Checkbox id="checkbox-disabled-field" disabled />
          <FieldLabel htmlFor="checkbox-disabled-field">
            گزینهٔ غیرفعال
          </FieldLabel>
        </Field>
      </FieldGroup>
    </Example>
  )
}

function RadioFields() {
  return (
    <Example title="فیلدهای Radio">
      <FieldGroup>
        <FieldSet>
          <FieldLegend variant="label">طرح اشتراک</FieldLegend>
          <RadioGroup defaultValue="free">
            <Field orientation="horizontal">
              <RadioGroupItem value="free" id="radio-free" />
              <FieldLabel htmlFor="radio-free">طرح رایگان</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <RadioGroupItem value="pro" id="radio-pro" />
              <FieldLabel htmlFor="radio-pro">طرح حرفه‌ای</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <RadioGroupItem value="enterprise" id="radio-enterprise" />
              <FieldLabel htmlFor="radio-enterprise">سازمانی</FieldLabel>
            </Field>
          </RadioGroup>
        </FieldSet>
        <FieldSet>
          <FieldLegend variant="label">سطح باتری</FieldLegend>
          <FieldDescription>
            سطح باتری دلخواه را انتخاب کنید.
          </FieldDescription>
          <RadioGroup>
            <Field orientation="horizontal">
              <RadioGroupItem value="high" id="battery-high" />
              <FieldLabel htmlFor="battery-high">بالا</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <RadioGroupItem value="medium" id="battery-medium" />
              <FieldLabel htmlFor="battery-medium">متوسط</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <RadioGroupItem value="low" id="battery-low" />
              <FieldLabel htmlFor="battery-low">پایین</FieldLabel>
            </Field>
          </RadioGroup>
        </FieldSet>
        <RadioGroup className="gap-6">
          <Field orientation="horizontal">
            <RadioGroupItem value="option1" id="radio-content-1" />
            <FieldContent>
              <FieldLabel htmlFor="radio-content-1">فعال کردن اثر انگشت</FieldLabel>
              <FieldDescription>
                اثر انگشت را فعال کنید تا دستگاه سریع باز شود.
              </FieldDescription>
            </FieldContent>
          </Field>
        </RadioGroup>
        <RadioGroup className="gap-3">
          <FieldLabel htmlFor="radio-title-1">
            <Field orientation="horizontal">
              <RadioGroupItem value="title1" id="radio-title-1" />
              <FieldContent>
                <FieldTitle>فعال کردن اثر انگشت</FieldTitle>
                <FieldDescription>
                  اثر انگشت را فعال کنید تا دستگاه سریع باز شود.
                </FieldDescription>
              </FieldContent>
            </Field>
          </FieldLabel>
        </RadioGroup>
        <FieldSet>
          <FieldLegend variant="label">Radio Group نامعتبر</FieldLegend>
          <RadioGroup>
            <Field data-invalid orientation="horizontal">
              <RadioGroupItem
                value="invalid1"
                id="radio-invalid-1"
                aria-invalid
              />
              <FieldLabel htmlFor="radio-invalid-1">
                گزینهٔ نامعتبر ۱
              </FieldLabel>
            </Field>
            <Field data-invalid orientation="horizontal">
              <RadioGroupItem
                value="invalid2"
                id="radio-invalid-2"
                aria-invalid
              />
              <FieldLabel htmlFor="radio-invalid-2">
                گزینهٔ نامعتبر ۲
              </FieldLabel>
            </Field>
          </RadioGroup>
        </FieldSet>
        <FieldSet>
          <FieldLegend variant="label">Radio Group غیرفعال</FieldLegend>
          <RadioGroup disabled>
            <Field data-disabled orientation="horizontal">
              <RadioGroupItem
                value="disabled1"
                id="radio-disabled-1"
                disabled
              />
              <FieldLabel htmlFor="radio-disabled-1">
                گزینهٔ غیرفعال ۱
              </FieldLabel>
            </Field>
            <Field data-disabled orientation="horizontal">
              <RadioGroupItem
                value="disabled2"
                id="radio-disabled-2"
                disabled
              />
              <FieldLabel htmlFor="radio-disabled-2">
                گزینهٔ غیرفعال ۲
              </FieldLabel>
            </Field>
          </RadioGroup>
        </FieldSet>
      </FieldGroup>
    </Example>
  )
}

function SwitchFields() {
  return (
    <Example title="فیلدهای Switch">
      <FieldGroup>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="switch-airplane">حالت هواپیما</FieldLabel>
            <FieldDescription>
              برای قطع همهٔ اتصال‌ها حالت هواپیما را روشن کنید.
            </FieldDescription>
          </FieldContent>
          <Switch id="switch-airplane" />
        </Field>
        <Field orientation="horizontal">
          <FieldLabel htmlFor="switch-dark">حالت تیره</FieldLabel>
          <Switch id="switch-dark" />
        </Field>
        <Field orientation="horizontal">
          <Switch id="switch-marketing" />
          <FieldContent>
            <FieldLabel htmlFor="switch-marketing">ایمیل‌های تبلیغاتی</FieldLabel>
            <FieldDescription>
              ایمیل‌هایی دربارهٔ محصولات و امکانات جدید دریافت کنید.
            </FieldDescription>
          </FieldContent>
        </Field>
        <Field>
          <FieldLabel>تنظیمات حریم خصوصی</FieldLabel>
          <FieldDescription>ترجیحات حریم خصوصی‌تان را مدیریت کنید.</FieldDescription>
          <Field orientation="horizontal">
            <Switch id="switch-profile" defaultChecked />
            <FieldLabel htmlFor="switch-profile">
              نمایه برای دیگران دیده شود
            </FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <Switch id="switch-email" />
            <FieldLabel htmlFor="switch-email">
              نمایش ایمیل در نمایه
            </FieldLabel>
          </Field>
        </Field>
        <Field data-invalid orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="switch-invalid">Switch نامعتبر</FieldLabel>
            <FieldDescription>
              این Switch خطای اعتبارسنجی دارد.
            </FieldDescription>
          </FieldContent>
          <Switch id="switch-invalid" aria-invalid />
        </Field>
        <Field data-disabled orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="switch-disabled-field">
              Switch غیرفعال
            </FieldLabel>
            <FieldDescription>
              این Switch اکنون غیرفعال است.
            </FieldDescription>
          </FieldContent>
          <Switch id="switch-disabled-field" disabled />
        </Field>
      </FieldGroup>
    </Example>
  )
}

function SliderFields() {
  const [volume, setVolume] = useState([50])
  const [brightness, setBrightness] = useState([75])
  const [temperature, setTemperature] = useState([0.3, 0.7])
  const [priceRange, setPriceRange] = useState([25, 75])
  const [colorBalance, setColorBalance] = useState([10, 20, 70])

  return (
    <Example title="فیلدهای Slider">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="slider-volume">بلندی صدا</FieldLabel>
          <Slider
            id="slider-volume"
            value={volume}
            onValueChange={(value) => setVolume(value as number[])}
            max={100}
            step={1}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="slider-brightness">روشنایی صفحه</FieldLabel>
          <Slider
            id="slider-brightness"
            value={brightness}
            onValueChange={(value) => setBrightness(value as number[])}
            max={100}
            step={5}
          />
          <FieldDescription>
            روشنایی فعلی: {brightness[0]}%
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="slider-quality">کیفیت ویدیو</FieldLabel>
          <FieldDescription>
            کیفیت بالاتر پهنای باند بیشتری مصرف می‌کند.
          </FieldDescription>
          <Slider
            id="slider-quality"
            defaultValue={[720]}
            max={1080}
            min={360}
            step={360}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="slider-temperature">
            بازهٔ دما
          </FieldLabel>
          <Slider
            id="slider-temperature"
            value={temperature}
            onValueChange={(value) => setTemperature(value as number[])}
            min={0}
            max={1}
            step={0.1}
          />
          <FieldDescription>
            بازه: {temperature[0].toFixed(1)} - {temperature[1].toFixed(1)}
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="slider-price-range">بازهٔ قیمت</FieldLabel>
          <Slider
            id="slider-price-range"
            value={priceRange}
            onValueChange={(value) => setPriceRange(value as number[])}
            max={100}
            step={5}
          />
          <FieldDescription>
            ${priceRange[0]} - ${priceRange[1]}
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="slider-color-balance">تعادل رنگ</FieldLabel>
          <Slider
            id="slider-color-balance"
            value={colorBalance}
            onValueChange={(value) => setColorBalance(value as number[])}
            max={100}
            step={10}
          />
          <FieldDescription>
            قرمز: {colorBalance[0]}%, Green: {colorBalance[1]}%, Blue:{" "}
            {colorBalance[2]}%
          </FieldDescription>
        </Field>
        <Field data-invalid>
          <FieldLabel htmlFor="slider-invalid">Slider نامعتبر</FieldLabel>
          <Slider
            id="slider-invalid"
            defaultValue={[30]}
            max={100}
            aria-invalid
          />
          <FieldDescription>
            این Slider خطای اعتبارسنجی دارد.
          </FieldDescription>
        </Field>
        <Field data-disabled>
          <FieldLabel htmlFor="slider-disabled-field">
            Slider غیرفعال
          </FieldLabel>
          <Slider
            id="slider-disabled-field"
            defaultValue={[50]}
            max={100}
            disabled
          />
          <FieldDescription>
            این Slider اکنون غیرفعال است.
          </FieldDescription>
        </Field>
      </FieldGroup>
    </Example>
  )
}

function InputOTPFields() {
  const [value, setValue] = useState("")
  const [pinValue, setPinValue] = useState("")

  return (
    <Example title="فیلدهای OTP">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="otp-basic">کد تأیید</FieldLabel>
          <InputOTP id="otp-basic" maxLength={6}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </Field>
        <Field>
          <FieldLabel htmlFor="otp-with-desc">کد یک‌بارمصرف را وارد کنید</FieldLabel>
          <InputOTP
            id="otp-with-desc"
            maxLength={6}
            value={value}
            onValueChange={setValue}
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
          <FieldDescription>
            کد ۶ رقمی ارسال‌شده به ایمیلتان را وارد کنید.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="otp-separator">
            احراز هویت دومرحله‌ای
          </FieldLabel>
          <InputOTP id="otp-separator" maxLength={6}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
            </InputOTPGroup>
            <InputOTPSeparator />
            <InputOTPGroup>
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
          <FieldDescription>
            کد برنامهٔ احراز هویت را وارد کنید.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="otp-pin">رمز پین</FieldLabel>
          <InputOTP
            id="otp-pin"
            maxLength={4}
            pattern={REGEXP_ONLY_DIGITS}
            value={pinValue}
            onValueChange={setPinValue}
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
            </InputOTPGroup>
          </InputOTP>
          <FieldDescription>
            Enter your 4-digit PIN (numbers only).
          </FieldDescription>
        </Field>
        <Field data-invalid>
          <FieldLabel htmlFor="otp-invalid">OTP نامعتبر</FieldLabel>
          <InputOTP id="otp-invalid" maxLength={6}>
            <InputOTPGroup>
              <InputOTPSlot index={0} aria-invalid />
              <InputOTPSlot index={1} aria-invalid />
              <InputOTPSlot index={2} aria-invalid />
              <InputOTPSlot index={3} aria-invalid />
              <InputOTPSlot index={4} aria-invalid />
              <InputOTPSlot index={5} aria-invalid />
            </InputOTPGroup>
          </InputOTP>
          <FieldDescription>
            این فیلد OTP خطای اعتبارسنجی دارد.
          </FieldDescription>
        </Field>
        <Field data-disabled>
          <FieldLabel htmlFor="otp-disabled-field">OTP غیرفعال</FieldLabel>
          <InputOTP id="otp-disabled-field" maxLength={6} disabled>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
          <FieldDescription>
            این فیلد OTP اکنون غیرفعال است.
          </FieldDescription>
        </Field>
      </FieldGroup>
    </Example>
  )
}

function HorizontalFields() {
  const basicItems = [
    { label: "یک میوه انتخاب کنید", value: null },
    { label: "سیب", value: "apple" },
    { label: "موز", value: "banana" },
    { label: "پرتقال", value: "orange" },
  ]

  return (
    <Example title="فیلدهای افقی">
      <FieldGroup className="**:data-[slot=field-content]:min-w-48">
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="horizontal-input">نام کاربری</FieldLabel>
            <FieldDescription>نام کاربری دلخواهتان را وارد کنید.</FieldDescription>
          </FieldContent>
          <Input id="horizontal-input" placeholder="johndoe" />
        </Field>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="horizontal-textarea">دربارهٔ من</FieldLabel>
            <FieldDescription>
              توضیح کوتاهی دربارهٔ خودتان بنویسید.
            </FieldDescription>
          </FieldContent>
          <Textarea
            id="horizontal-textarea"
            placeholder="از خودتان بگویید..."
          />
        </Field>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="horizontal-switch">
              اعلان‌های ایمیلی
            </FieldLabel>
            <FieldDescription>
              به‌روزرسانی‌های حسابتان را با ایمیل دریافت کنید.
            </FieldDescription>
          </FieldContent>
          <Switch id="horizontal-switch" />
        </Field>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="horizontal-select">میوهٔ دلخواه</FieldLabel>
            <FieldDescription>میوهٔ دلخواهتان را انتخاب کنید.</FieldDescription>
          </FieldContent>
          <Select items={basicItems}>
            <SelectTrigger id="horizontal-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {basicItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="horizontal-native-select">کشور</FieldLabel>
            <FieldDescription>کشورتان را انتخاب کنید.</FieldDescription>
          </FieldContent>
          <NativeSelect id="horizontal-native-select">
            <NativeSelectOption value="">یک کشور انتخاب کنید</NativeSelectOption>
            <NativeSelectOption value="us">ایالات متحده</NativeSelectOption>
            <NativeSelectOption value="uk">بریتانیا</NativeSelectOption>
            <NativeSelectOption value="ca">کانادا</NativeSelectOption>
          </NativeSelect>
        </Field>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="horizontal-slider">بلندی صدا</FieldLabel>
            <FieldDescription>میزان صدا را تنظیم کنید.</FieldDescription>
          </FieldContent>
          <Slider id="horizontal-slider" defaultValue={[50]} max={100} />
        </Field>
      </FieldGroup>
    </Example>
  )
}
