import * as React from "react"

import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button } from "@bonyad/ui/button"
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
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@bonyad/ui/select"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@bonyad/ui/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@bonyad/ui/tooltip"

export default function DialogExample() {
  return (
    <ExampleWrapper>
      <DialogScrollableContent />
      <DialogWithStickyFooter />
      <DialogNoCloseButton />
    </ExampleWrapper>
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
