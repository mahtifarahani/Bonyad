"use client"

import * as React from "react"
import { toast } from "sonner"

import {
  Example,
  ExampleWrapper,
} from "./example"
import { Button } from "@bonyad/ui/button"
import { Card, CardContent, CardFooter } from "@bonyad/ui/card"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
} from "@bonyad/ui/combobox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@bonyad/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@bonyad/ui/field"
import { Input } from "@bonyad/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@bonyad/ui/input-group"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@bonyad/ui/item"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@bonyad/ui/select"
import { IconGlobe, IconSelector } from "@tabler/icons-react"

export default function ComboboxExample() {
  return (
    <ExampleWrapper>
      <ComboboxBasic />
      <ComboboxDisabled />
      <ComboboxSides />
      <ComboboxInvalid />
      <ComboboxWithClear />
      <ComboboxAutoHighlight />
      <ComboboxWithGroups />
      <ComboboxWithGroupsAndSeparator />
      <ComboboxLargeList />
      <ComboxboxInputAddon />
      <ComboboxInPopup />
      <ComboboxWithForm />
      <ComboboxMultiple />
      <ComboboxMultipleDisabled />
      <ComboboxMultipleInvalid />
      <ComboboxMultipleNoRemove />
      <ComboboxWithCustomItems />
      <ComboboxInDialog />
      <ComboboxWithOtherInputs />
      <ComboboxDisabledItems />
    </ExampleWrapper>
  )
}

const frameworks = [
  "Next.js",
  "SvelteKit",
  "Nuxt.js",
  "Remix",
  "Astro",
] as const

const countries = [
  { code: "", value: "", continent: "", label: "انتخاب کشور" },
  { code: "af", value: "afghanistan", label: "افغانستان", continent: "آسیا" },
  { code: "al", value: "albania", label: "آلبانی", continent: "اروپا" },
  { code: "dz", value: "algeria", label: "الجزایر", continent: "آفریقا" },
  { code: "ad", value: "andorra", label: "آندورا", continent: "اروپا" },
  { code: "ao", value: "angola", label: "آنگولا", continent: "آفریقا" },
  {
    code: "ar",
    value: "argentina",
    label: "آرژانتین",
    continent: "آمریکای جنوبی",
  },
  { code: "am", value: "armenia", label: "ارمنستان", continent: "آسیا" },
  { code: "au", value: "australia", label: "استرالیا", continent: "اقیانوسیه" },
  { code: "at", value: "austria", label: "اتریش", continent: "اروپا" },
  { code: "az", value: "azerbaijan", label: "آذربایجان", continent: "آسیا" },
  {
    code: "bs",
    value: "bahamas",
    label: "باهاما",
    continent: "آمریکای شمالی",
  },
  { code: "bh", value: "bahrain", label: "بحرین", continent: "آسیا" },
  { code: "bd", value: "bangladesh", label: "بنگلادش", continent: "آسیا" },
  {
    code: "bb",
    value: "barbados",
    label: "باربادوس",
    continent: "آمریکای شمالی",
  },
  { code: "by", value: "belarus", label: "بلاروس", continent: "اروپا" },
  { code: "be", value: "belgium", label: "بلژیک", continent: "اروپا" },
  { code: "bz", value: "belize", label: "بلیز", continent: "آمریکای شمالی" },
  { code: "bj", value: "benin", label: "بنین", continent: "آفریقا" },
  { code: "bt", value: "bhutan", label: "بوتان", continent: "آسیا" },
  {
    code: "bo",
    value: "bolivia",
    label: "بولیوی",
    continent: "آمریکای جنوبی",
  },
  {
    code: "ba",
    value: "bosnia-and-herzegovina",
    label: "بوسنی و هرزگوین",
    continent: "اروپا",
  },
  { code: "bw", value: "botswana", label: "بوتسوانا", continent: "آفریقا" },
  { code: "br", value: "brazil", label: "برزیل", continent: "آمریکای جنوبی" },
  { code: "bn", value: "brunei", label: "برونئی", continent: "آسیا" },
  { code: "bg", value: "bulgaria", label: "بلغارستان", continent: "اروپا" },
  {
    code: "bf",
    value: "burkina-faso",
    label: "بورکینافاسو",
    continent: "آفریقا",
  },
  { code: "bi", value: "burundi", label: "بوروندی", continent: "آفریقا" },
  { code: "kh", value: "cambodia", label: "کامبوج", continent: "آسیا" },
  { code: "cm", value: "cameroon", label: "کامرون", continent: "آفریقا" },
  { code: "ca", value: "canada", label: "کانادا", continent: "آمریکای شمالی" },
  { code: "cv", value: "cape-verde", label: "کیپ ورد", continent: "آفریقا" },
  {
    code: "cf",
    value: "central-african-republic",
    label: "جمهوری آفریقای مرکزی",
    continent: "آفریقا",
  },
  { code: "td", value: "chad", label: "چاد", continent: "آفریقا" },
  { code: "cl", value: "chile", label: "شیلی", continent: "آمریکای جنوبی" },
  { code: "cn", value: "china", label: "چین", continent: "آسیا" },
  {
    code: "co",
    value: "colombia",
    label: "کلمبیا",
    continent: "آمریکای جنوبی",
  },
  { code: "km", value: "comoros", label: "کومور", continent: "آفریقا" },
  { code: "cg", value: "congo", label: "کنگو", continent: "آفریقا" },
  {
    code: "cr",
    value: "costa-rica",
    label: "کاستاریکا",
    continent: "آمریکای شمالی",
  },
  { code: "hr", value: "croatia", label: "کرواسی", continent: "اروپا" },
  { code: "cu", value: "cuba", label: "کوبا", continent: "آمریکای شمالی" },
  { code: "cy", value: "cyprus", label: "قبرس", continent: "آسیا" },
  {
    code: "cz",
    value: "czech-republic",
    label: "جمهوری چک",
    continent: "اروپا",
  },
  { code: "dk", value: "denmark", label: "دانمارک", continent: "اروپا" },
  { code: "dj", value: "djibouti", label: "جیبوتی", continent: "آفریقا" },
  {
    code: "dm",
    value: "dominica",
    label: "دومینیکا",
    continent: "آمریکای شمالی",
  },
  {
    code: "do",
    value: "dominican-republic",
    label: "جمهوری دومینیکن",
    continent: "آمریکای شمالی",
  },
  {
    code: "ec",
    value: "ecuador",
    label: "اکوادور",
    continent: "آمریکای جنوبی",
  },
  { code: "eg", value: "egypt", label: "مصر", continent: "آفریقا" },
  {
    code: "sv",
    value: "el-salvador",
    label: "السالوادور",
    continent: "آمریکای شمالی",
  },
  {
    code: "gq",
    value: "equatorial-guinea",
    label: "گینهٔ استوایی",
    continent: "آفریقا",
  },
  { code: "er", value: "eritrea", label: "اریتره", continent: "آفریقا" },
  { code: "ee", value: "estonia", label: "استونی", continent: "اروپا" },
  { code: "et", value: "ethiopia", label: "اتیوپی", continent: "آفریقا" },
  { code: "fj", value: "fiji", label: "فیجی", continent: "اقیانوسیه" },
  { code: "fi", value: "finland", label: "فنلاند", continent: "اروپا" },
  { code: "fr", value: "france", label: "فرانسه", continent: "اروپا" },
  { code: "ga", value: "gabon", label: "گابن", continent: "آفریقا" },
  { code: "gm", value: "gambia", label: "گامبیا", continent: "آفریقا" },
  { code: "ge", value: "georgia", label: "گرجستان", continent: "آسیا" },
  { code: "de", value: "germany", label: "آلمان", continent: "اروپا" },
  { code: "gh", value: "ghana", label: "غنا", continent: "آفریقا" },
  { code: "gr", value: "greece", label: "یونان", continent: "اروپا" },
  {
    code: "gd",
    value: "grenada",
    label: "گرنادا",
    continent: "آمریکای شمالی",
  },
  {
    code: "gt",
    value: "guatemala",
    label: "گواتمالا",
    continent: "آمریکای شمالی",
  },
  { code: "gn", value: "guinea", label: "گینه", continent: "آفریقا" },
  {
    code: "gw",
    value: "guinea-bissau",
    label: "گینه بیسائو",
    continent: "آفریقا",
  },
  { code: "gy", value: "guyana", label: "گویان", continent: "آمریکای جنوبی" },
  { code: "ht", value: "haiti", label: "هائیتی", continent: "آمریکای شمالی" },
  {
    code: "hn",
    value: "honduras",
    label: "هندوراس",
    continent: "آمریکای شمالی",
  },
  { code: "hu", value: "hungary", label: "مجارستان", continent: "اروپا" },
  { code: "is", value: "iceland", label: "ایسلند", continent: "اروپا" },
  { code: "in", value: "india", label: "هند", continent: "آسیا" },
  { code: "id", value: "indonesia", label: "اندونزی", continent: "آسیا" },
  { code: "ir", value: "iran", label: "ایران", continent: "آسیا" },
  { code: "iq", value: "iraq", label: "عراق", continent: "آسیا" },
  { code: "ie", value: "ireland", label: "ایرلند", continent: "اروپا" },
  { code: "il", value: "israel", label: "اسرائیل", continent: "آسیا" },
  { code: "it", value: "italy", label: "ایتالیا", continent: "اروپا" },
  {
    code: "jm",
    value: "jamaica",
    label: "جامائیکا",
    continent: "آمریکای شمالی",
  },
  { code: "jp", value: "japan", label: "ژاپن", continent: "آسیا" },
  { code: "jo", value: "jordan", label: "اردن", continent: "آسیا" },
  { code: "kz", value: "kazakhstan", label: "قزاقستان", continent: "آسیا" },
  { code: "ke", value: "kenya", label: "کنیا", continent: "آفریقا" },
  { code: "kw", value: "kuwait", label: "کویت", continent: "آسیا" },
  { code: "kg", value: "kyrgyzstan", label: "قرقیزستان", continent: "آسیا" },
  { code: "la", value: "laos", label: "لائوس", continent: "آسیا" },
  { code: "lv", value: "latvia", label: "لتونی", continent: "اروپا" },
  { code: "lb", value: "lebanon", label: "لبنان", continent: "آسیا" },
  { code: "ls", value: "lesotho", label: "لسوتو", continent: "آفریقا" },
  { code: "lr", value: "liberia", label: "لیبریا", continent: "آفریقا" },
  { code: "ly", value: "libya", label: "لیبی", continent: "آفریقا" },
  {
    code: "li",
    value: "liechtenstein",
    label: "لیختن‌اشتاین",
    continent: "اروپا",
  },
  { code: "lt", value: "lithuania", label: "لیتوانی", continent: "اروپا" },
  { code: "lu", value: "luxembourg", label: "لوکزامبورگ", continent: "اروپا" },
  { code: "mg", value: "madagascar", label: "ماداگاسکار", continent: "آفریقا" },
  { code: "mw", value: "malawi", label: "مالاوی", continent: "آفریقا" },
  { code: "my", value: "malaysia", label: "مالزی", continent: "آسیا" },
  { code: "mv", value: "maldives", label: "مالدیو", continent: "آسیا" },
  { code: "ml", value: "mali", label: "مالی", continent: "آفریقا" },
  { code: "mt", value: "malta", label: "مالت", continent: "اروپا" },
  {
    code: "mh",
    value: "marshall-islands",
    label: "جزایر مارشال",
    continent: "اقیانوسیه",
  },
  { code: "mr", value: "mauritania", label: "موریتانی", continent: "آفریقا" },
  { code: "mu", value: "mauritius", label: "موریس", continent: "آفریقا" },
  { code: "mx", value: "mexico", label: "مکزیک", continent: "آمریکای شمالی" },
  {
    code: "fm",
    value: "micronesia",
    label: "میکرونزی",
    continent: "اقیانوسیه",
  },
  { code: "md", value: "moldova", label: "مولداوی", continent: "اروپا" },
  { code: "mc", value: "monaco", label: "موناکو", continent: "اروپا" },
  { code: "mn", value: "mongolia", label: "مغولستان", continent: "آسیا" },
  { code: "me", value: "montenegro", label: "مونته‌نگرو", continent: "اروپا" },
  { code: "ma", value: "morocco", label: "مراکش", continent: "آفریقا" },
  { code: "mz", value: "mozambique", label: "موزامبیک", continent: "آفریقا" },
  { code: "mm", value: "myanmar", label: "میانمار", continent: "آسیا" },
  { code: "na", value: "namibia", label: "نامیبیا", continent: "آفریقا" },
  { code: "nr", value: "nauru", label: "نائورو", continent: "اقیانوسیه" },
  { code: "np", value: "nepal", label: "نپال", continent: "آسیا" },
  {
    code: "nl",
    value: "netherlands",
    label: "هلند",
    continent: "اروپا",
  },
  {
    code: "nz",
    value: "new-zealand",
    label: "نیوزیلند",
    continent: "اقیانوسیه",
  },
  {
    code: "ni",
    value: "nicaragua",
    label: "نیکاراگوئه",
    continent: "آمریکای شمالی",
  },
  { code: "ne", value: "niger", label: "نیجر", continent: "آفریقا" },
  { code: "ng", value: "nigeria", label: "نیجریه", continent: "آفریقا" },
  { code: "kp", value: "north-korea", label: "کرهٔ شمالی", continent: "آسیا" },
  {
    code: "mk",
    value: "north-macedonia",
    label: "مقدونیهٔ شمالی",
    continent: "اروپا",
  },
  { code: "no", value: "norway", label: "نروژ", continent: "اروپا" },
  { code: "om", value: "oman", label: "عمان", continent: "آسیا" },
  { code: "pk", value: "pakistan", label: "پاکستان", continent: "آسیا" },
  { code: "pw", value: "palau", label: "پالائو", continent: "اقیانوسیه" },
  { code: "ps", value: "palestine", label: "فلسطین", continent: "آسیا" },
  { code: "pa", value: "panama", label: "پاناما", continent: "آمریکای شمالی" },
  {
    code: "pg",
    value: "papua-new-guinea",
    label: "پاپوآ گینهٔ نو",
    continent: "اقیانوسیه",
  },
  {
    code: "py",
    value: "paraguay",
    label: "پاراگوئه",
    continent: "آمریکای جنوبی",
  },
  { code: "pe", value: "peru", label: "پرو", continent: "آمریکای جنوبی" },
  { code: "ph", value: "philippines", label: "فیلیپین", continent: "آسیا" },
  { code: "pl", value: "poland", label: "لهستان", continent: "اروپا" },
  { code: "pt", value: "portugal", label: "پرتغال", continent: "اروپا" },
  { code: "qa", value: "qatar", label: "قطر", continent: "آسیا" },
  { code: "ro", value: "romania", label: "رومانی", continent: "اروپا" },
  { code: "ru", value: "russia", label: "روسیه", continent: "اروپا" },
  { code: "rw", value: "rwanda", label: "رواندا", continent: "آفریقا" },
  { code: "ws", value: "samoa", label: "ساموآ", continent: "اقیانوسیه" },
  { code: "sm", value: "san-marino", label: "سان مارینو", continent: "اروپا" },
  {
    code: "sa",
    value: "saudi-arabia",
    label: "عربستان سعودی",
    continent: "آسیا",
  },
  { code: "sn", value: "senegal", label: "سنگال", continent: "آفریقا" },
  { code: "rs", value: "serbia", label: "صربستان", continent: "اروپا" },
  { code: "sc", value: "seychelles", label: "سیشل", continent: "آفریقا" },
  {
    code: "sl",
    value: "sierra-leone",
    label: "سیرالئون",
    continent: "آفریقا",
  },
  { code: "sg", value: "singapore", label: "سنگاپور", continent: "آسیا" },
  { code: "sk", value: "slovakia", label: "اسلواکی", continent: "اروپا" },
  { code: "si", value: "slovenia", label: "اسلوونی", continent: "اروپا" },
  {
    code: "sb",
    value: "solomon-islands",
    label: "جزایر سلیمان",
    continent: "اقیانوسیه",
  },
  { code: "so", value: "somalia", label: "سومالی", continent: "آفریقا" },
  {
    code: "za",
    value: "south-africa",
    label: "آفریقای جنوبی",
    continent: "آفریقا",
  },
  { code: "kr", value: "south-korea", label: "کرهٔ جنوبی", continent: "آسیا" },
  {
    code: "ss",
    value: "south-sudan",
    label: "سودان جنوبی",
    continent: "آفریقا",
  },
  { code: "es", value: "spain", label: "اسپانیا", continent: "اروپا" },
  { code: "lk", value: "sri-lanka", label: "سری‌لانکا", continent: "آسیا" },
  { code: "sd", value: "sudan", label: "سودان", continent: "آفریقا" },
  {
    code: "sr",
    value: "suriname",
    label: "سورینام",
    continent: "آمریکای جنوبی",
  },
  { code: "se", value: "sweden", label: "سوئد", continent: "اروپا" },
  {
    code: "ch",
    value: "switzerland",
    label: "سوئیس",
    continent: "اروپا",
  },
  { code: "sy", value: "syria", label: "سوریه", continent: "آسیا" },
  { code: "tw", value: "taiwan", label: "تایوان", continent: "آسیا" },
  { code: "tj", value: "tajikistan", label: "تاجیکستان", continent: "آسیا" },
  { code: "tz", value: "tanzania", label: "تانزانیا", continent: "آفریقا" },
  { code: "th", value: "thailand", label: "تایلند", continent: "آسیا" },
  { code: "tl", value: "timor-leste", label: "تیمور شرقی", continent: "آسیا" },
  { code: "tg", value: "togo", label: "توگو", continent: "آفریقا" },
  { code: "to", value: "tonga", label: "تونگا", continent: "اقیانوسیه" },
  {
    code: "tt",
    value: "trinidad-and-tobago",
    label: "ترینیداد و توباگو",
    continent: "آمریکای شمالی",
  },
  { code: "tn", value: "tunisia", label: "تونس", continent: "آفریقا" },
  { code: "tr", value: "turkey", label: "ترکیه", continent: "آسیا" },
  {
    code: "tm",
    value: "turkmenistan",
    label: "ترکمنستان",
    continent: "آسیا",
  },
  { code: "tv", value: "tuvalu", label: "تووالو", continent: "اقیانوسیه" },
  { code: "ug", value: "uganda", label: "اوگاندا", continent: "آفریقا" },
  { code: "ua", value: "ukraine", label: "اوکراین", continent: "اروپا" },
  {
    code: "ae",
    value: "united-arab-emirates",
    label: "امارات متحدهٔ عربی",
    continent: "آسیا",
  },
  {
    code: "gb",
    value: "united-kingdom",
    label: "بریتانیا",
    continent: "اروپا",
  },
  {
    code: "us",
    value: "united-states",
    label: "ایالات متحده",
    continent: "آمریکای شمالی",
  },
  {
    code: "uy",
    value: "uruguay",
    label: "اروگوئه",
    continent: "آمریکای جنوبی",
  },
  { code: "uz", value: "uzbekistan", label: "ازبکستان", continent: "آسیا" },
  { code: "vu", value: "vanuatu", label: "وانواتو", continent: "اقیانوسیه" },
  {
    code: "va",
    value: "vatican-city",
    label: "واتیکان",
    continent: "اروپا",
  },
  {
    code: "ve",
    value: "venezuela",
    label: "ونزوئلا",
    continent: "آمریکای جنوبی",
  },
  { code: "vn", value: "vietnam", label: "ویتنام", continent: "آسیا" },
  { code: "ye", value: "yemen", label: "یمن", continent: "آسیا" },
  { code: "zm", value: "zambia", label: "زامبیا", continent: "آفریقا" },
  { code: "zw", value: "zimbabwe", label: "زیمبابوه", continent: "آفریقا" },
]

const timezones = [
  {
    value: "قارهٔ آمریکا",
    items: [
      "(GMT-5) نیویورک",
      "(GMT-8) لس‌آنجلس",
      "(GMT-6) شیکاگو",
      "(GMT-5) تورنتو",
      "(GMT-8) ونکوور",
      "(GMT-3) سائوپائولو",
    ],
  },
  {
    value: "اروپا",
    items: [
      "(GMT+0) لندن",
      "(GMT+1) پاریس",
      "(GMT+1) برلین",
      "(GMT+1) رم",
      "(GMT+1) مادرید",
      "(GMT+1) آمستردام",
    ],
  },
  {
    value: "آسیا و اقیانوسیه",
    items: [
      "(GMT+9) توکیو",
      "(GMT+8) شانگهای",
      "(GMT+8) سنگاپور",
      "(GMT+4) دبی",
      "(GMT+11) سیدنی",
      "(GMT+9) سئول",
    ],
  },
] as const

function ComboboxBasic() {
  return (
    <Example title="پایه">
      <Combobox items={frameworks}>
        <ComboboxInput placeholder="یک فریم‌ورک انتخاب کنید" />
        <ComboboxContent>
          <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Example>
  )
}

function ComboboxSides() {
  return (
    <Example title="سمت‌ها" containerClassName="col-span-2">
      <div className="flex flex-wrap justify-center gap-2">
        {(
          [
            "inline-start",
            "left",
            "top",
            "bottom",
            "right",
            "inline-end",
          ] as const
        ).map((side) => (
          <Combobox key={side} items={frameworks}>
            <ComboboxInput
              placeholder={side.replace("-", " ")}
              className="w-32 **:data-[slot=input-group-control]:capitalize"
            />
            <ComboboxContent side={side}>
              <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
              <ComboboxList>
                {(item) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        ))}
      </div>
    </Example>
  )
}

function ComboboxDisabled() {
  return (
    <Example title="غیرفعال">
      <Combobox items={frameworks}>
        <ComboboxInput placeholder="یک فریم‌ورک انتخاب کنید" disabled />
        <ComboboxContent>
          <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Example>
  )
}

const disabledFrameworks = ["Nuxt.js", "Remix"]

function ComboboxDisabledItems() {
  return (
    <Example title="آیتم‌های غیرفعال">
      <Combobox items={frameworks}>
        <ComboboxInput placeholder="یک فریم‌ورک انتخاب کنید" />
        <ComboboxContent>
          <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem
                key={item}
                value={item}
                disabled={disabledFrameworks.includes(item)}
              >
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Example>
  )
}

function ComboboxInvalid() {
  return (
    <Example title="نامعتبر">
      <div className="flex flex-col gap-4">
        <Combobox items={frameworks}>
          <ComboboxInput placeholder="یک فریم‌ورک انتخاب کنید" aria-invalid="true" />
          <ComboboxContent>
            <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
            <ComboboxList>
              {(item) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <Field data-invalid>
          <FieldLabel htmlFor="combobox-framework-invalid">
            فریم‌ورک
          </FieldLabel>
          <Combobox items={frameworks}>
            <ComboboxInput
              id="combobox-framework-invalid"
              placeholder="یک فریم‌ورک انتخاب کنید"
              aria-invalid
            />
            <ComboboxContent>
              <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
              <ComboboxList>
                {(item) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          <FieldDescription>یک فریم‌ورک معتبر انتخاب کنید.</FieldDescription>
          <FieldError errors={[{ message: "این فیلد الزامی است." }]} />
        </Field>
      </div>
    </Example>
  )
}

function ComboboxWithClear() {
  return (
    <Example title="با دکمهٔ پاک کردن">
      <Combobox items={frameworks} defaultValue={frameworks[0]}>
        <ComboboxInput placeholder="یک فریم‌ورک انتخاب کنید" showClear />
        <ComboboxContent>
          <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Example>
  )
}

function ComboboxWithGroups() {
  return (
    <Example title="با گروه‌ها">
      <Combobox items={timezones}>
        <ComboboxInput placeholder="یک منطقهٔ زمانی انتخاب کنید" />
        <ComboboxContent>
          <ComboboxEmpty>منطقهٔ زمانی‌ای پیدا نشد.</ComboboxEmpty>
          <ComboboxList>
            {(group) => (
              <ComboboxGroup key={group.value} items={group.items}>
                <ComboboxLabel>{group.value}</ComboboxLabel>
                <ComboboxCollection>
                  {(item) => (
                    <ComboboxItem key={item} value={item}>
                      {item}
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Example>
  )
}

function ComboboxWithGroupsAndSeparator() {
  return (
    <Example title="با گروه‌ها و جداکننده">
      <Combobox items={timezones}>
        <ComboboxInput placeholder="یک منطقهٔ زمانی انتخاب کنید" />
        <ComboboxContent>
          <ComboboxEmpty>منطقهٔ زمانی‌ای پیدا نشد.</ComboboxEmpty>
          <ComboboxList>
            {(group) => (
              <ComboboxGroup key={group.value} items={group.items}>
                <ComboboxLabel>{group.value}</ComboboxLabel>
                <ComboboxCollection>
                  {(item) => (
                    <ComboboxItem key={item} value={item}>
                      {item}
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
                <ComboboxSeparator />
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Example>
  )
}

function ComboboxWithForm() {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.target as HTMLFormElement)
    const framework = formData.get("framework") as string
    toast(`You selected ${framework} as your framework.`)
  }

  return (
    <Example title="فرم با Combobox">
      <Card className="w-full max-w-sm" size="sm">
        <CardContent>
          <form
            id="form-with-combobox"
            className="w-full"
            onSubmit={handleSubmit}
          >
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="framework">فریم‌ورک</FieldLabel>
                <Combobox items={frameworks}>
                  <ComboboxInput
                    id="framework"
                    name="framework"
                    placeholder="یک فریم‌ورک انتخاب کنید"
                    required
                  />
                  <ComboboxContent>
                    <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
                    <ComboboxList>
                      {(item) => (
                        <ComboboxItem key={item} value={item}>
                          {item}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter>
          <Button type="submit" form="form-with-combobox">
            ثبت
          </Button>
        </CardFooter>
      </Card>
    </Example>
  )
}

const largeListItems = Array.from({ length: 100 }, (_, i) => `Item ${i + 1}`)

function ComboboxLargeList() {
  return (
    <Example title="فهرست بلند (۱۰۰ آیتم)">
      <Combobox items={largeListItems}>
        <ComboboxInput placeholder="جستجو در ۱۰۰ آیتم" />
        <ComboboxContent>
          <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Example>
  )
}

function ComboboxAutoHighlight() {
  return (
    <Example title="با برجسته‌سازی خودکار">
      <Combobox items={frameworks} autoHighlight>
        <ComboboxInput placeholder="یک فریم‌ورک انتخاب کنید" />
        <ComboboxContent>
          <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Example>
  )
}

function ComboxboxInputAddon() {
  return (
    <Example title="با افزونهٔ آیکن">
      <Combobox items={timezones}>
        <ComboboxInput placeholder="یک منطقهٔ زمانی انتخاب کنید">
          <InputGroupAddon>
            <IconGlobe
            />
          </InputGroupAddon>
        </ComboboxInput>
        <ComboboxContent alignOffset={-28} className="w-60">
          <ComboboxEmpty>منطقهٔ زمانی‌ای پیدا نشد.</ComboboxEmpty>
          <ComboboxList>
            {(group) => (
              <ComboboxGroup key={group.value} items={group.items}>
                <ComboboxLabel>{group.value}</ComboboxLabel>
                <ComboboxCollection>
                  {(item) => (
                    <ComboboxItem key={item} value={item}>
                      {item}
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Example>
  )
}

function ComboboxInPopup() {
  return (
    <Example title="Combobox در Popup">
      <Combobox items={countries} defaultValue={countries[0]}>
        <ComboboxTrigger
          render={
            <Button
              variant="outline"
              className="w-64 justify-between font-normal"
            />
          }
        >
          <ComboboxValue />
        </ComboboxTrigger>
        <ComboboxContent>
          <ComboboxInput showTrigger={false} placeholder="جستجو" />
          <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item.code} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Example>
  )
}

function ComboboxMultiple() {
  const anchor = useComboboxAnchor()

  return (
    <Example title="Combobox چندتایی">
      <Combobox
        multiple
        autoHighlight
        items={frameworks}
        defaultValue={[frameworks[0]]}
      >
        <ComboboxChips ref={anchor}>
          <ComboboxValue>
            {(values) => (
              <React.Fragment>
                {values.map((value: string) => (
                  <ComboboxChip key={value}>{value}</ComboboxChip>
                ))}
                <ComboboxChipsInput />
              </React.Fragment>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Example>
  )
}

function ComboboxMultipleDisabled() {
  const anchor = useComboboxAnchor()

  return (
    <Example title="Combobox چندتایی غیرفعال">
      <Combobox
        multiple
        autoHighlight
        items={frameworks}
        defaultValue={[frameworks[0], frameworks[1]]}
        disabled
      >
        <ComboboxChips ref={anchor}>
          <ComboboxValue>
            {(values) => (
              <React.Fragment>
                {values.map((value: string) => (
                  <ComboboxChip key={value}>{value}</ComboboxChip>
                ))}
                <ComboboxChipsInput disabled />
              </React.Fragment>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Example>
  )
}

function ComboboxMultipleInvalid() {
  const anchor1 = useComboboxAnchor()
  const anchor2 = useComboboxAnchor()

  return (
    <Example title="Combobox چندتایی نامعتبر">
      <div className="flex flex-col gap-4">
        <Combobox
          multiple
          autoHighlight
          items={frameworks}
          defaultValue={[frameworks[0], frameworks[1]]}
        >
          <ComboboxChips ref={anchor1}>
            <ComboboxValue>
              {(values) => (
                <React.Fragment>
                  {values.map((value: string) => (
                    <ComboboxChip key={value}>{value}</ComboboxChip>
                  ))}
                  <ComboboxChipsInput aria-invalid="true" />
                </React.Fragment>
              )}
            </ComboboxValue>
          </ComboboxChips>
          <ComboboxContent anchor={anchor1}>
            <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
            <ComboboxList>
              {(item) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <Field data-invalid>
          <FieldLabel htmlFor="combobox-multiple-invalid">
            فریم‌ورک‌ها
          </FieldLabel>
          <Combobox
            multiple
            autoHighlight
            items={frameworks}
            defaultValue={[frameworks[0], frameworks[1], frameworks[2]]}
          >
            <ComboboxChips ref={anchor2}>
              <ComboboxValue>
                {(values) => (
                  <React.Fragment>
                    {values.map((value: string) => (
                      <ComboboxChip key={value}>{value}</ComboboxChip>
                    ))}
                    <ComboboxChipsInput
                      id="combobox-multiple-invalid"
                      aria-invalid
                    />
                  </React.Fragment>
                )}
              </ComboboxValue>
            </ComboboxChips>
            <ComboboxContent anchor={anchor2}>
              <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
              <ComboboxList>
                {(item) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          <FieldDescription>
            دست‌کم یک فریم‌ورک انتخاب کنید.
          </FieldDescription>
          <FieldError errors={[{ message: "این فیلد الزامی است." }]} />
        </Field>
      </div>
    </Example>
  )
}

function ComboboxMultipleNoRemove() {
  const anchor = useComboboxAnchor()

  return (
    <Example title="Combobox چندتایی (بدون حذف)">
      <Combobox
        multiple
        autoHighlight
        items={frameworks}
        defaultValue={[frameworks[0], frameworks[1]]}
      >
        <ComboboxChips ref={anchor}>
          <ComboboxValue>
            {(values) => (
              <React.Fragment>
                {values.map((value: string) => (
                  <ComboboxChip key={value} showRemove={false}>
                    {value}
                  </ComboboxChip>
                ))}
                <ComboboxChipsInput />
              </React.Fragment>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Example>
  )
}

function ComboboxWithCustomItems() {
  return (
    <Example title="با نمایش سفارشی آیتم">
      <Combobox
        items={countries.filter((country) => country.code !== "")}
        itemToStringValue={(country: (typeof countries)[number]) =>
          country.label
        }
      >
        <ComboboxInput placeholder="جستجوی کشور..." />
        <ComboboxContent>
          <ComboboxEmpty>کشوری پیدا نشد.</ComboboxEmpty>
          <ComboboxList>
            {(country) => (
              <ComboboxItem key={country.code} value={country}>
                <Item size="xs" className="p-0">
                  <ItemContent>
                    <ItemTitle className="whitespace-nowrap">
                      {country.label}
                    </ItemTitle>
                    <ItemDescription>
                      {country.continent} ({country.code})
                    </ItemDescription>
                  </ItemContent>
                </Item>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Example>
  )
}

function ComboboxInDialog() {
  const [open, setOpen] = React.useState(false)

  return (
    <Example title="Combobox در Dialog">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button variant="outline" />}>
          باز کردن Dialog
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>انتخاب فریم‌ورک</DialogTitle>
            <DialogDescription>
              فریم‌ورک دلخواهتان را از فهرست زیر انتخاب کنید.
            </DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor="framework-dialog" className="sr-only">
              فریم‌ورک
            </FieldLabel>
            <Combobox items={frameworks}>
              <ComboboxInput
                id="framework-dialog"
                placeholder="یک فریم‌ورک انتخاب کنید"
              />
              <ComboboxContent>
                <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
                <ComboboxList>
                  {(item) => (
                    <ComboboxItem key={item} value={item}>
                      {item}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </Field>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              انصراف
            </Button>
            <Button
              type="button"
              onClick={() => {
                toast("فریم‌ورک انتخاب شد.")
                setOpen(false)
              }}
            >
              تأیید
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Example>
  )
}

const items = [
  {
    label: "یک فریم‌ورک انتخاب کنید",
    value: null,
  },
  {
    label: "React",
    value: "react",
  },
  {
    label: "Vue",
    value: "vue",
  },
  {
    label: "Angular",
    value: "angular",
  },
  {
    label: "Svelte",
    value: "svelte",
  },
  {
    label: "Solid",
    value: "solid",
  },
  {
    label: "Preact",
    value: "preact",
  },
  {
    label: "Next.js",
    value: "next.js",
  },
]

function ComboboxWithOtherInputs() {
  return (
    <Example title="با ورودی‌های دیگر">
      <Combobox items={frameworks}>
        <ComboboxInput placeholder="یک فریم‌ورک انتخاب کنید" className="w-52" />
        <ComboboxContent>
          <ComboboxEmpty>آیتمی پیدا نشد.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <Select items={items}>
        <SelectTrigger className="w-52">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Button
        variant="outline"
        className="w-52 justify-between font-normal text-muted-foreground"
      >
        یک فریم‌ورک انتخاب کنید
        <IconSelector
        />
      </Button>
      <Input placeholder="یک فریم‌ورک انتخاب کنید" className="w-52" />
      <InputGroup className="w-52">
        <InputGroupInput placeholder="یک فریم‌ورک انتخاب کنید" />
        <InputGroupAddon align="inline-end">
          <IconSelector
          />
        </InputGroupAddon>
      </InputGroup>
    </Example>
  )
}
