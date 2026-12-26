import * as React from "react"

import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button } from "@bonyad/ui/button"
import { Checkbox } from "@bonyad/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@bonyad/ui/dialog"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "@bonyad/ui/field"
import { Input } from "@bonyad/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@bonyad/ui/input-group"
import { Kbd } from "@bonyad/ui/kbd"
import {
  NativeSelect,
  NativeSelectOption,
} from "@bonyad/ui/native-select"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@bonyad/ui/select"
import { Switch } from "@bonyad/ui/switch"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@bonyad/ui/tabs"
import { Textarea } from "@bonyad/ui/textarea"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@bonyad/ui/tooltip"
import { IconInfoCircle } from "@tabler/icons-react"

export default function DialogExample() {
  return (
    <ExampleWrapper>
      <DialogWithForm />
      <DialogScrollableContent />
      <DialogWithStickyFooter />
      <DialogNoCloseButton />
      <DialogChatSettings />
    </ExampleWrapper>
  )
}

function DialogWithForm() {
  return (
    <Example title="با فرم" className="items-center justify-center">
      <Dialog>
        <form>
          <DialogTrigger render={<Button variant="outline" />}>
            ویرایش نمایه
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>ویرایش نمایه</DialogTitle>
              <DialogDescription>
                نمایه‌تان را اینجا ویرایش کنید و در پایان «ذخیره» را بزنید. نمایه بلافاصله به‌روز می‌شود.
              </DialogDescription>
            </DialogHeader>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name-1">نام</FieldLabel>
                <Input id="name-1" name="name" defaultValue="Pedro Duarte" />
              </Field>
              <Field>
                <FieldLabel htmlFor="username-1">نام کاربری</FieldLabel>
                <Input
                  id="username-1"
                  name="username"
                  defaultValue="@peduarte"
                />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>
                انصراف
              </DialogClose>
              <Button type="submit">ذخیرهٔ تغییرات</Button>
            </DialogFooter>
          </DialogContent>
        </form>
      </Dialog>
    </Example>
  )
}

function DialogScrollableContent() {
  return (
    <Example title="محتوای پیمایش‌پذیر" className="items-center justify-center">
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>
          محتوای پیمایش‌پذیر
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>محتوای پیمایش‌پذیر</DialogTitle>
            <DialogDescription>
              این Dialog محتوای پیمایش‌پذیر دارد.
            </DialogDescription>
          </DialogHeader>
          <div className="no-scrollbar max-h-[70vh] overflow-y-auto style-vega:-mx-6 style-vega:px-6 style-nova:-mx-4 style-nova:px-4 style-lyra:-mx-4 style-lyra:px-4 style-maia:-mx-6 style-maia:px-6 style-mira:-mx-4 style-mira:px-4 style-luma:-mx-6 style-luma:px-6 style-rhea:-mx-6 style-rhea:px-6">
            {Array.from({ length: 10 }).map((_, index) => (
              <p
                key={index}
                className="mb-4 leading-normal style-lyra:mb-2 style-lyra:leading-relaxed"
              >
                لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ و با استفاده از طراحان گرافیک است. چاپگرها و متون بلکه روزنامه و مجله در ستون و سطرآنچنان که لازم است و برای شرایط فعلی تکنولوژی مورد نیاز و کاربردهای متنوع با هدف بهبود ابزارهای کاربردی می‌باشد. کتاب‌های زیادی در شصت و سه درصد گذشته، حال و آینده شناخت فراوان جامعه و متخصصان را می‌طلبد.
              </p>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </Example>
  )
}

function DialogWithStickyFooter() {
  return (
    <Example title="با پانویس چسبان" className="items-center justify-center">
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>
          پانویس چسبان
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>محتوای پیمایش‌پذیر</DialogTitle>
            <DialogDescription>
              این Dialog محتوای پیمایش‌پذیر دارد.
            </DialogDescription>
          </DialogHeader>
          <div className="no-scrollbar max-h-[70vh] overflow-y-auto style-vega:-mx-6 style-vega:px-6 style-nova:-mx-4 style-nova:px-4 style-lyra:-mx-4 style-lyra:px-4 style-maia:-mx-6 style-maia:px-6 style-mira:-mx-4 style-mira:px-4 style-luma:-mx-6 style-luma:px-6 style-rhea:-mx-6 style-rhea:px-6">
            {Array.from({ length: 10 }).map((_, index) => (
              <p
                key={index}
                className="mb-4 leading-normal style-lyra:mb-2 style-lyra:leading-relaxed"
              >
                لورم ایپسوم متن ساختگی با تولید سادگی نامفهوم از صنعت چاپ و با استفاده از طراحان گرافیک است. چاپگرها و متون بلکه روزنامه و مجله در ستون و سطرآنچنان که لازم است و برای شرایط فعلی تکنولوژی مورد نیاز و کاربردهای متنوع با هدف بهبود ابزارهای کاربردی می‌باشد. کتاب‌های زیادی در شصت و سه درصد گذشته، حال و آینده شناخت فراوان جامعه و متخصصان را می‌طلبد.
              </p>
            ))}
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              بستن
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Example>
  )
}

function DialogNoCloseButton() {
  return (
    <Example title="بدون دکمهٔ بستن" className="items-center justify-center">
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>
          بدون دکمهٔ بستن
        </DialogTrigger>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>بدون دکمهٔ بستن</DialogTitle>
            <DialogDescription>
              این Dialog دکمهٔ بستن در گوشهٔ بالا ندارد.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              بستن
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Example>
  )
}

const spokenLanguages = [
  { label: "خودکار", value: "auto" },
  { label: "انگلیسی", value: "en" },
  { label: "اسپانیایی", value: "es" },
  { label: "فرانسوی", value: "fr" },
  { label: "آلمانی", value: "de" },
  { label: "ایتالیایی", value: "it" },
  { label: "پرتغالی", value: "pt" },
  { label: "روسی", value: "ru" },
  { label: "چینی", value: "zh" },
  { label: "ژاپنی", value: "ja" },
  { label: "کره‌ای", value: "ko" },
  { label: "عربی", value: "ar" },
  { label: "هندی", value: "hi" },
  { label: "بنگالی", value: "bn" },
  { label: "تلوگو", value: "te" },
  { label: "مراتی", value: "mr" },
  { label: "کانادایی", value: "kn" },
  { label: "مالایالم", value: "ml" },
]

const voices = [
  { label: "سمانه", value: "samantha" },
  { label: "علی", value: "alex" },
  { label: "فرید", value: "fred" },
  { label: "ویدا", value: "victoria" },
  { label: "تارا", value: "tom" },
  { label: "کیانا", value: "karen" },
  { label: "سام", value: "sam" },
  { label: "دانیال", value: "daniel" },
]

const themes = [
  { label: "روشن", value: "light" },
  { label: "تیره", value: "dark" },
  { label: "سیستم", value: "system" },
]

const accents = [
  { label: "Default", value: "default" },
  { label: "قرمز", value: "red" },
  { label: "آبی", value: "blue" },
  { label: "سبز", value: "green" },
  { label: "بنفش", value: "purple" },
  { label: "صورتی", value: "pink" },
]

function DialogChatSettings() {
  const [tab, setTab] = React.useState("general")
  const [theme, setTheme] = React.useState("system")
  const [accentColor, setAccentColor] = React.useState("default")
  const [spokenLanguage, setSpokenLanguage] = React.useState("en")
  const [voice, setVoice] = React.useState("samantha")

  return (
    <Example title="تنظیمات گفتگو" className="items-center justify-center">
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>
          تنظیمات گفتگو
        </DialogTrigger>
        <DialogContent className="min-w-md">
          <DialogHeader>
            <DialogTitle>تنظیمات گفتگو</DialogTitle>
            <DialogDescription>
              تنظیمات گفتگو را شخصی کنید: پوسته، رنگ تأکیدی، زبان گفتار، صدا، شخصیت و دستورهای سفارشی.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <NativeSelect
              value={tab}
              onChange={(e) => setTab(e.target.value)}
              className="w-full md:hidden"
            >
              <NativeSelectOption value="general">عمومی</NativeSelectOption>
              <NativeSelectOption value="notifications">
                اعلان‌ها
              </NativeSelectOption>
              <NativeSelectOption value="personalization">
                شخصی‌سازی
              </NativeSelectOption>
              <NativeSelectOption value="security">امنیت</NativeSelectOption>
            </NativeSelect>
            <Tabs value={tab} onValueChange={(value) => value && setTab(value)}>
              <TabsList className="hidden w-full md:flex">
                <TabsTrigger value="general">عمومی</TabsTrigger>
                <TabsTrigger value="notifications">اعلان‌ها</TabsTrigger>
                <TabsTrigger value="personalization">
                  شخصی‌سازی
                </TabsTrigger>
                <TabsTrigger value="security">امنیت</TabsTrigger>
              </TabsList>
              <div className="border **:data-[slot=select-trigger]:min-w-[125px] style-vega:min-h-[550px] style-vega:rounded-lg style-vega:p-6 style-nova:min-h-[460px] style-nova:rounded-lg style-nova:p-4 style-lyra:min-h-[450px] style-lyra:rounded-none style-lyra:p-4 style-maia:min-h-[550px] style-maia:rounded-xl style-maia:p-6 style-mira:min-h-[450px] style-mira:rounded-md style-mira:p-4 style-luma:min-h-[550px] style-luma:rounded-xl style-luma:p-6 style-rhea:min-h-[480px] style-rhea:rounded-2xl style-rhea:p-6">
                <TabsContent value="general">
                  <FieldSet>
                    <FieldGroup>
                      <Field orientation="horizontal">
                        <FieldLabel htmlFor="theme">پوسته</FieldLabel>
                        <Select
                          items={themes}
                          value={theme}
                          onValueChange={(value) => setTheme(value as string)}
                        >
                          <SelectTrigger id="theme">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent align="end">
                            <SelectGroup>
                              {themes.map((theme) => (
                                <SelectItem
                                  key={theme.value}
                                  value={theme.value}
                                >
                                  {theme.label}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </Field>
                      <FieldSeparator />
                      <Field orientation="horizontal">
                        <FieldLabel htmlFor="accent-color">
                          رنگ تأکیدی
                        </FieldLabel>
                        <Select
                          items={accents}
                          value={accentColor}
                          onValueChange={(value) =>
                            setAccentColor(value as string)
                          }
                        >
                          <SelectTrigger id="accent-color">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent align="end">
                            <SelectGroup>
                              {accents.map((accent) => (
                                <SelectItem
                                  key={accent.value}
                                  value={accent.value}
                                >
                                  {accent.label}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </Field>
                      <FieldSeparator />
                      <Field orientation="responsive">
                        <FieldContent>
                          <FieldLabel htmlFor="spoken-language">
                            زبان گفتار
                          </FieldLabel>
                          <FieldDescription>
                            برای بهترین نتیجه، زبانی را که بیشتر با آن صحبت می‌کنید انتخاب کنید. اگر در فهرست نیست، شاید با تشخیص خودکار پشتیبانی شود.
                          </FieldDescription>
                        </FieldContent>
                        <Select
                          items={spokenLanguages}
                          value={spokenLanguage}
                          onValueChange={(value) =>
                            setSpokenLanguage(value as string)
                          }
                        >
                          <SelectTrigger id="spoken-language">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent align="end">
                            <SelectGroup>
                              {spokenLanguages.map((language) => (
                                <SelectItem
                                  key={language.value}
                                  value={language.value}
                                >
                                  {language.label}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </Field>
                      <FieldSeparator />
                      <Field orientation="horizontal">
                        <FieldLabel htmlFor="voice">صدا</FieldLabel>
                        <Select
                          items={voices}
                          value={voice}
                          onValueChange={(value) => setVoice(value as string)}
                        >
                          <SelectTrigger id="voice">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent align="end">
                            <SelectGroup>
                              {voices.map((voice) => (
                                <SelectItem
                                  key={voice.value}
                                  value={voice.value}
                                >
                                  {voice.label}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </Field>
                    </FieldGroup>
                  </FieldSet>
                </TabsContent>
                <TabsContent value="notifications">
                  <FieldGroup>
                    <FieldSet>
                      <FieldLabel>پاسخ‌ها</FieldLabel>
                      <FieldDescription>
                        وقتی دستیار به درخواست‌های زمان‌بر مثل پژوهش یا ساخت تصویر پاسخ داد، باخبر شوید.
                      </FieldDescription>
                      <FieldGroup data-slot="checkbox-group">
                        <Field orientation="horizontal">
                          <Checkbox id="push" defaultChecked disabled />
                          <FieldLabel htmlFor="push" className="font-normal">
                            اعلان‌های فوری
                          </FieldLabel>
                        </Field>
                      </FieldGroup>
                    </FieldSet>
                    <FieldSeparator />
                    <FieldSet>
                      <FieldLabel>کارها</FieldLabel>
                      <FieldDescription>
                        وقتی کارهایی که ساخته‌اید به‌روز شدند، باخبر شوید. <a href="#">مدیریت کارها</a>
                      </FieldDescription>
                      <FieldGroup data-slot="checkbox-group">
                        <Field orientation="horizontal">
                          <Checkbox id="push-tasks" />
                          <FieldLabel
                            htmlFor="push-tasks"
                            className="font-normal"
                          >
                            اعلان‌های فوری
                          </FieldLabel>
                        </Field>
                        <Field orientation="horizontal">
                          <Checkbox id="email-tasks" />
                          <FieldLabel
                            htmlFor="email-tasks"
                            className="font-normal"
                          >
                            اعلان‌های ایمیلی
                          </FieldLabel>
                        </Field>
                      </FieldGroup>
                    </FieldSet>
                  </FieldGroup>
                </TabsContent>
                <TabsContent value="personalization">
                  <FieldGroup>
                    <Field orientation="responsive">
                      <FieldLabel htmlFor="nickname">نام مستعار</FieldLabel>
                      <InputGroup>
                        <InputGroupInput
                          id="nickname"
                          placeholder="بردیا"
                          className="@md/field-group:max-w-[200px]"
                        />
                        <InputGroupAddon align="inline-end">
                          <Tooltip>
                            <TooltipTrigger
                              render={<InputGroupButton size="icon-xs" />}
                            >
                              <IconInfoCircle
                              />
                            </TooltipTrigger>
                            <TooltipContent className="flex items-center gap-2">
                              برای شناختن شما در گفتگو به کار می‌رود. <Kbd>N</Kbd>
                            </TooltipContent>
                          </Tooltip>
                        </InputGroupAddon>
                      </InputGroup>
                    </Field>
                    <FieldSeparator />
                    <Field
                      orientation="responsive"
                      className="@md/field-group:flex-col @2xl/field-group:flex-row"
                    >
                      <FieldContent>
                        <FieldLabel htmlFor="about">بیشتر دربارهٔ شما</FieldLabel>
                        <FieldDescription>
                          بیشتر از خودتان بگویید تا تجربه‌تان را شخصی کنیم.
                        </FieldDescription>
                      </FieldContent>
                      <Textarea
                        id="about"
                        placeholder="من مهندس نرم‌افزارم..."
                        className="min-h-[120px] @md/field-group:min-w-full @2xl/field-group:min-w-[300px]"
                      />
                    </Field>
                    <FieldSeparator />
                    <FieldLabel>
                      <Field orientation="horizontal">
                        <FieldContent>
                          <FieldLabel htmlFor="customization">
                            فعال کردن شخصی‌سازی
                          </FieldLabel>
                          <FieldDescription>
                            شخصی‌سازی را فعال کنید تا دستیار به شما نزدیک‌تر شود.
                          </FieldDescription>
                        </FieldContent>
                        <Switch id="customization" defaultChecked />
                      </Field>
                    </FieldLabel>
                  </FieldGroup>
                </TabsContent>
                <TabsContent value="security">
                  <FieldGroup>
                    <Field orientation="horizontal">
                      <FieldContent>
                        <FieldLabel htmlFor="2fa">
                          احراز هویت چندمرحله‌ای
                        </FieldLabel>
                        <FieldDescription>
                          برای امنیت حساب، احراز هویت چندمرحله‌ای را فعال کنید. اگر دستگاه احراز دومرحله‌ای ندارید، از کد یک‌بارمصرفی که به ایمیلتان می‌آید استفاده کنید.
                        </FieldDescription>
                      </FieldContent>
                      <Switch id="2fa" />
                    </Field>
                    <FieldSeparator />
                    <Field orientation="horizontal">
                      <FieldContent>
                        <FieldTitle>خروج</FieldTitle>
                        <FieldDescription>
                          از حسابتان در این دستگاه خارج شوید.
                        </FieldDescription>
                      </FieldContent>
                      <Button variant="outline" size="sm">
                        خروج
                      </Button>
                    </Field>
                    <FieldSeparator />
                    <Field orientation="horizontal">
                      <FieldContent>
                        <FieldTitle>خروج از همهٔ دستگاه‌ها</FieldTitle>
                        <FieldDescription>
                          با این کار از همهٔ دستگاه‌ها، از جمله نشست فعلی، خارج می‌شوید. اعمال تغییرات ممکن است تا ۳۰ دقیقه طول بکشد.
                        </FieldDescription>
                      </FieldContent>
                      <Button variant="outline" size="sm">
                        خروج از همه
                      </Button>
                    </Field>
                  </FieldGroup>
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>
    </Example>
  )
}
