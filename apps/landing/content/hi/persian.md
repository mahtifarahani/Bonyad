# भाषाएं और दिशा

`@bonyad/ui` और `@bonyad/ravand` किसी भी भाषा में, दाएं से बाएं या बाएं से दाएं काम करते हैं। **पढ़ने की दिशा और भाषा अलग-अलग हैं:** `DirectionProvider` केवल लेआउट और कीबोर्ड ऐरो की दिशा नियंत्रित करता है, जबकि `LocaleProvider` बिल्ट-इन कंपोनेंट स्ट्रिंग्स, अंक, कैलेंडर और करेंसी संभालता है।

इसका डेटा सिद्धांत हर भाषा में एक जैसा रहता है: **प्रदर्शन** यूज़र की भाषा के अनुसार होता है, जबकि **डेटा** मशीन-अनुकूल रहता है (`number`, ISO `"yyyy-MM-dd"` स्ट्रिंग्स, `Date`, और `File[]`)।

जब कोई प्रोवाइडर माउंट न हो, तो अंग्रेजी (`en-US`, LTR) डिफ़ॉल्ट होती है। अंग्रेजी और फारसी टेक्स्ट बिल्ट-इन मिलते हैं, और फारसी पर विशेष ध्यान दिया गया है (जलाली कैलेंडर, शब्दों में संख्याएं, बंडल किया हुआ YekanBakh फॉन्ट)। कोई भी अन्य भाषा `Intl` फॉर्मेटिंग और अपनी `strings` डिक्शनरी के साथ काम करती है।

## दिशा से अलग भाषा

### `DirectionProvider`

अपने ऐप को `@bonyad/ui/direction` से [`DirectionProvider`](/docs/ui/direction) में रैप करें और उसके `direction` prop को `<html dir>` के साथ सिंक रखें:

<!-- code 1 -->

`DirectionProvider`, Base UI की पढ़ने की दिशा सेट करता है और दिशा-आधारित कंपोनेंट्स (जैसे [`Calendar`](/docs/ui/calendar), [`Carousel`](/docs/ui/carousel), [`Sidebar`](/docs/ui/sidebar), [`Sheet`](/docs/ui/sheet), और [`Toaster`](/docs/ui/sonner)) को सिंक में रखता है:

- **[`Calendar`](/docs/ui/calendar):** कीबोर्ड ऐरो कीज़ को सक्रिय पढ़ने की दिशा से मैप करता है (RTL में `ArrowLeft` अगले दिन पर ले जाता है)।
- **[`Carousel`](/docs/ui/carousel):** स्क्रॉल दिशा, कीबोर्ड ऐरो और शेवरॉन की दिशा कॉन्फ़िगर करता है।
- **[`Sidebar`](/docs/ui/sidebar) और [`Sheet`](/docs/ui/sheet):** डिफ़ॉल्ट रूप से `Sidebar` को इनलाइन स्टार्ट (RTL में दाईं, LTR में बाईं ओर) और `Sheet` को इनलाइन एंड पर रखता है।

`DirectionProvider` कभी टेक्स्ट, अंक, करेंसी या कैलेंडर नहीं बदलता। इसका `direction` prop डिफ़ॉल्ट रूप से `"ltr"` होता है।

### `LocaleProvider` और `useLocale`

BCP 47 `locale`, वैकल्पिक ISO 4217 `currency`, और वैकल्पिक `strings` (`Partial<UiStrings>`) सेट करने के लिए अपने ऐप को `@bonyad/ui/locale` से `LocaleProvider` में रैप करें। `<html lang>` को `locale` के साथ सिंक रखें:

<!-- code 2 -->

किसी भी अन्य भाषा के लिए अंक, विभाजक, महीनों के नाम, सप्ताह का पहला दिन और करेंसी प्रतीक `Intl` से आते हैं। बिल्ट-इन कंपोनेंट लेबल के लिए अपनी `strings` पास करें (जो की छूट जाए वह अंग्रेजी पर लौटती है):

<!-- code 3 -->

जब पेज का कोई एक हिस्सा दूसरी भाषा या करेंसी इस्तेमाल करे, तो एक `LocaleProvider` के अंदर दूसरा नेस्ट करें। कंपोनेंट्स के अंदर मानों को Bonyad के इनपुट्स जैसा फॉर्मेट करने के लिए `useLocale()` कॉल करें:

<!-- code 4 -->

### Ravand पैनल में (`RavandProvider`)

`RavandProvider` आपके लिए `DirectionProvider` और `LocaleProvider` दोनों माउंट करता है। इसका डिफ़ॉल्ट `locale="en-US"` और `dir={localeDirection(locale)}` (`"ltr"`) होता है:

<!-- code 5 -->

### रनटाइम पर भाषा बदलना

किसी BCP 47 लोकेल टैग से `'rtl'` या `'ltr'` निकालने के लिए `@bonyad/ui/lib/locale` से `localeDirection(locale)` उपयोग करें, और `document.documentElement.lang`, `document.documentElement.dir`, `DirectionProvider` व `LocaleProvider` को एक साथ अपडेट करें:

<!-- code 6 -->

`lang` सेट करने से लिपि-आधारित फॉन्ट स्टैक अपडेट होता है और सहायक तकनीक को सही उच्चारण आवाज़ का पता चलता है, जबकि `dir` और `DirectionProvider` लेआउट और पोर्टल पोज़िशनिंग पलटते हैं। RTL स्क्रीन के अंदर स्वाभाविक रूप से बाएं से दाएं मानों (ईमेल, फोन नंबर, API कुंजी, SKU) के लिए सीधे इनपुट या टेक्स्ट एलिमेंट पर `dir="ltr"` सेट करें।

### लोकेल टैग में अंक या कैलेंडर चुनना

BCP 47 Unicode एक्सटेंशन भाषा बदले बिना दूसरा कैलेंडर (`ca`) या अंक प्रणाली (`nu`) चुन सकते हैं:

<!-- code 7 -->

### बिल्ट-इन UI स्ट्रिंग्स (`@bonyad/ui/lib/ui-strings`)

`@bonyad/ui/lib/ui-strings` से `UiStrings`, `enUiStrings`, `faUiStrings`, `UiStringsContext` और `useUiStrings()` एक्सपोर्ट होते हैं। `LocaleProvider`, `fa-*` लोकेल के लिए `faUiStrings`, बाकी के लिए `enUiStrings` चुनता है और आपके दिए गए `strings` ओवरराइड को ऊपर मर्ज कर देता है।

### लिपि के अनुसार फॉन्ट

`theme.css`, `dir` से नहीं बल्कि `lang` के आधार पर अरबी-लिपि भाषाओं (`fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`) को `--ui-font-fa` (YekanBakh) और बाकी सभी भाषाओं को `--ui-font-en` (Inter / सिस्टम) देता है। जिस लिपि को इनमें से कोई स्टैक कवर नहीं करता (जैसे जापानी), उसके लिए `@bonyad/ui/styles.css` इम्पोर्ट करने के बाद `:lang(...)` टारगेट करें:

<!-- code 8 -->

### सीमाएं

- **अनुवाद:** `@bonyad/ui` और `@bonyad/ravand` में केवल अंग्रेजी और फारसी स्ट्रिंग्स शामिल हैं। किसी भी अन्य भाषा के लिए अपनी `strings` (और Ravand में `uiStrings`) देनी होती हैं; छूटी हुई कीज़ अंग्रेजी पर लौटती हैं।
- **कैलेंडर:** `DatePicker` और `DateRangePicker` जलाली (`persian`) या ग्रेगोरियन-माह कैलेंडर ग्रिड रेंडर करते हैं। बिना ग्रिड वाले कैलेंडर (जैसे हिजरी या हिब्रू) ग्रेगोरियन पर लौट जाते हैं ताकि पिकर और फॉर्मेट की गई तारीख का टेक्स्ट मेल खाएं।

## लोकेल-आधारित कंपोनेंट्स

`@bonyad/ui`, shadcn की शैली में लिखे लोकेल-आधारित अतिरिक्त कंपोनेंट्स देता है जो बेस कंपोनेंट्स के साथ फ्लैट एक्सपोर्ट होते हैं।

| कंपोनेंट                                           | इम्पोर्ट                         | मान कॉन्ट्रैक्ट                                     |
| ----------------------------------------------- | ------------------------------ | ----------------------------------------------- |
| `LocaleProvider` / `useLocale`                  | `@bonyad/ui/locale`            | प्रोवाइडर / हुक                                   |
| [`DatePicker`](/docs/ui/date-picker)            | `@bonyad/ui/date-picker`       | ISO `"yyyy-MM-dd"` \| `null`                    |
| [`DateRangePicker`](/docs/ui/date-range-picker) | `@bonyad/ui/date-range-picker` | `{ from: string; to?: string }` \| `null`       |
| [`JalaliCalendar`](/docs/ui/jalali-calendar)    | `@bonyad/ui/jalali-calendar`   | `Date` (मानक DayPicker `selected` / `onSelect`) |
| [`NumberInput`](/docs/ui/number-input)          | `@bonyad/ui/number-input`      | `number \| null`                                |
| [`NumberStepper`](/docs/ui/number-stepper)      | `@bonyad/ui/number-stepper`    | `number \| null`                                |
| [`MoneyInput`](/docs/ui/money-input)            | `@bonyad/ui/money-input`       | `number \| null`                                |
| [`PasswordInput`](/docs/ui/password-input)      | `@bonyad/ui/password-input`    | `string` (मानक `value` / `onChange`)            |
| [`FileDropzone`](/docs/ui/file-dropzone)        | `@bonyad/ui/file-dropzone`     | `File[]`                                        |

सभी अतिरिक्त इनपुट एक समान कॉन्ट्रैक्ट का पालन करते हैं:

- **कंट्रोल्ड या अनकंट्रोल्ड:** `value` / `defaultValue` / `onValueChange` (`PasswordInput` को छोड़कर, जो मानक `<input>` के `value` / `defaultValue` / `onChange` इस्तेमाल करता है)।
- **Props फोकस योग्य एलिमेंट पर फॉरवर्ड होते हैं:** `id` (`FieldLabel htmlFor` के लिए), `name`, `aria-invalid`, `onBlur` और `disabled` [`Field`](/docs/ui/field) के अंदर नेटिव इनपुट्स की तरह ही काम करते हैं।
- **स्कीमा-फर्स्ट वैलिडेशन:** कंपोनेंट्स min/max सीमा, फाइल साइज़ सीमा या required एरर जैसे बिजनेस नियम लागू नहीं करते; इन्हें अपने फॉर्म स्कीमा (जैसे Zod) में रखें।

### `DatePicker` और `DateRangePicker`

दोनों पिकर कैलेंडर, महीनों के नाम, दिनों के नाम, अंक और सप्ताह के पहले दिन के लिए `LocaleProvider` का पालन करते हैं (`fa-IR` में `۱۰ آذر ۱۴۰۵`, `en-US` में `Dec 1, 2026`, `de-DE` में `1. Dez. 2026`)। हर स्थिति में `value` और `onValueChange` टाइमज़ोन-सुरक्षित ISO तारीख स्ट्रिंग्स (`"2026-12-01"`) या `null` (रेंज के लिए `{ from, to? }`) इस्तेमाल करते हैं।

- `placeholder` डिफ़ॉल्ट रूप से सक्रिय `UiStrings` से आता है (`Pick a date` / `'انتخاب تاریخ'`; `Pick a date range` / `'انتخاب بازهٔ تاریخ'`)।
- `DateRangePicker` डेस्कटॉप पर अगल-बगल दो महीने और मोबाइल पर एक दिखाता है, और `rangeSeparator` डिफ़ॉल्ट रूप से `' – '` (फारसी में `' تا '`) होता है।
- `calendarProps` कोई भी कैलेंडर prop फॉरवर्ड करता है (जैसे `disabled={{ after: new Date() }}` या `captionLayout="dropdown"`)।
- पॉपओवर खोलने पर फोकस सीधे चुने गए दिन (या आज) पर जाता है।

<!-- code 9 -->

### `NumberInput`, `NumberStepper` और `useNumberInput`

[raqam](https://github.com/47vigen/raqam) के `useNumberField` पर बने और shadcn के `Input` (या `NumberStepper` के लिए `InputGroup`) से रेंडर किए गए हैं। ये हर लोकेल में फारसी (`۰–۹`), अरबी (`٠–٩`) और लैटिन (`0–9`) अंक स्वीकारते हैं, `LocaleProvider` (या प्रति-इनपुट `locale` ओवरराइड) के अनुसार अंक व विभाजक दिखाते हैं, और JavaScript `number` (या खाली होने पर `null`) देते हैं।

- `grouping`: टाइप करते समय हज़ार विभाजक जोड़ता है (`en-US` में `1,250,000`, `de-DE` में `1.250.000`, `fa-IR` में `۱٬۲۵۰٬۰۰۰`) और कर्सर की जगह बनाए रखता है।
- `decimal`: दशमलव हिस्से की अनुमति देता है और `inputMode` को `'numeric'` से `'decimal'` में बदलता है।
- `min`, `max`, `step`: ArrowUp / ArrowDown `step` जोड़ते/घटाते हैं (Shift: ×10) और सीमाओं पर रुकते हैं; सीमा के बाहर टाइप किए मान ब्लर पर क्लैम्प होते हैं।
- `useNumberInput` एक्सपोर्ट किया गया है ताकि आप कस्टम `<input>` रैपर के अंदर ठीक यही व्यवहार दोबारा इस्तेमाल कर सकें।

<!-- code 10 -->

### `MoneyInput`

`useNumberInput` को [`InputGroup`](/docs/ui/input-group) के अंदर रैप करता है, जिसमें `grouping` चालू रहता है और इनलाइन एंड पर करेंसी इकाई एडऑन होता है।

- `unit` डिफ़ॉल्ट रूप से `LocaleProvider` की `currency` का प्रतीक होता है (जैसे `EUR` के लिए `€`, `USD` के लिए `$`), बिना `currency` के फारसी में `'تومان'`, या दोनों न होने पर कुछ नहीं। कोई भी कस्टम लेबल या `React.ReactNode` दिखाने के लिए `unit` पास करें।
- सेंट वाली करेंसी अपने आप `decimal` चालू कर देती हैं (`decimal={false}` इसे बंद करता है)।

<!-- code 11 -->

### `PasswordInput`

एक [`InputGroup`](/docs/ui/input-group) जिसमें `dir="ltr"` पासवर्ड `<input>` और `aria-pressed` के साथ इनलाइन-एंड पर दिखाएं/छिपाएं टॉगल बटन होता है।

- `toggleLabel` टॉगल बटन के एक्सेसिबल लेबल को ओवरराइड करता है (डिफ़ॉल्ट `UiStrings['Show password']`)।
- मानक `<input>` props (`value`, `defaultValue`, `onChange`, `autoComplete`) इस्तेमाल करता है।

### `FileDropzone`

[`Empty`](/docs/ui/empty) और [`Item`](/docs/ui/item) से बना ड्रैग-एंड-ड्रॉप अपलोड एरिया और चुनी गई फाइलों की लिस्ट। नेटिव फाइल इनपुट छिपा रहता है (`tabIndex={-1}`, `aria-hidden`) जबकि `id` कीबोर्ड से पहुँच योग्य ट्रिगर बटन से जुड़ता है।

- `value` / `defaultValue` / `onValueChange`: `File[]`
- `accept`, `multiple` (डिफ़ॉल्ट `false`), `disabled`
- डिफ़ॉल्ट लेबल (`title`, `description`, `buttonLabel`, `removeLabel`) `LocaleProvider` की `UiStrings` से आते हैं, और फाइल के आकार सक्रिय लोकेल में `Intl.NumberFormat` से फॉर्मेट होते हैं (`en-US` में `12 kB`, `fa-IR` में `۱۲ کیلوبایت`)।

## लोकेल फॉर्मेटिंग हेल्पर्स (`@bonyad/ui/lib/locale`)

React कंपोनेंट्स के अंदर `@bonyad/ui/locale` से `useLocale()` को प्राथमिकता दें। React के बाहर (चार्ट्स, सर्वर्स, टेस्ट्स) `@bonyad/ui/lib/locale` से इम्पोर्ट करें:

| फंक्शन               | सिग्नेचर                                                                            | उदाहरण आउटपुट                                                                        |
| ------------------ | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `createFormatters` | `(locale: string, opts?: { currency?: string }) => Formatters`                    | `createFormatters('de-DE', { currency: 'EUR' }).formatMoney(1250)` → `'1.250,00 €'` |
| `localeDirection`  | `(locale: string) => 'ltr' \| 'rtl'`                                              | `localeDirection('ar-EG')` → `'rtl'`, `localeDirection('de-DE')` → `'ltr'`          |
| `resolveLocale`    | `(locale: string) => { dateLocale, language, region, calendar, numberingSystem }` | `resolveLocale('fa-IR').calendar` → `'persian'`                                     |
| `moneyUnit`        | `(locale: string, currency?: string) => string \| undefined`                      | `moneyUnit('de-DE', 'EUR')` → `'€'`, `moneyUnit('fa-IR')` → `'تومان'`               |
| `toLatinDigits`    | `(value: string) => string`                                                       | `toLatinDigits('۰۹۱۲-٣٤٥')` → `'0912-345'`                                          |
| `isISODate`        | `(value: string) => boolean`                                                      | `isISODate('2026-12-01')` → `true`                                                  |
| `toISODate`        | `(date: Date) => string`                                                          | `toISODate(new Date(2026, 11, 1))` → `'2026-12-01'`                                 |
| `parseISODate`     | `(value: string) => Date`                                                         | `parseISODate('2026-12-01')` → `new Date(2026, 11, 1)`                              |

> **`parseISODate` / `toISODate` क्यों महत्वपूर्ण हैं:** JavaScript का `new Date('2026-12-01')` केवल-तारीख स्ट्रिंग्स को UTC मध्यरात्रि मानकर पार्स करता है, जिससे नेगेटिव UTC ऑफसेट में तारीख एक दिन पीछे खिसक सकती है। `formatDate`, `DatePicker`, `DateRangePicker`, `parseISODate` और `toISODate` हमेशा `yyyy-MM-dd` को लोकल समय में पढ़ते हैं ताकि कैलेंडर चयन कभी एक दिन न खिसके।

## फारसी सपोर्ट

फारसी को बिल्ट-इन स्ट्रिंग्स (`faUiStrings` और `faRavandStrings`), बंडल की गई YekanBakh टाइपोग्राफी, जलाली कैलेंडर ग्रिड और केवल-फारसी हेल्पर्स मिलते हैं।

### `JalaliCalendar`

[`Calendar`](/docs/ui/calendar) को `@daypicker/persian` के साथ रैप करता है: फारसी महीनों व दिनों के नाम, फारसी अंक (`numerals="arabext"`), शनिवार से शुरू होने वाला सप्ताह और डिफ़ॉल्ट रूप से `dir="rtl"`। हर `react-day-picker` prop काम करता है, और इनपुट व आउटपुट तारीखें मानक JavaScript `Date` इंस्टेंस होती हैं।

<!-- code 12 -->

### केवल-फारसी हेल्पर्स (`@bonyad/ui/lib/persian`)

`@bonyad/ui/lib/persian` केवल-फारसी ऐप्स और फारसी-विशेष यूटिलिटीज़ के लिए उपलब्ध रहता है (हमेशा `fa-IR` में फॉर्मेटिंग, साथ ही `numberToWords` और `parseJalaliDate`):

| फंक्शन              | सिग्नेचर                                                                              | उदाहरण आउटपुट                                            |
| ----------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `toPersianDigits` | `(value: string \| number) => string`                                               | `toPersianDigits('ORD-1405')` → `'ORD-۱۴۰۵'`            |
| `formatNumber`    | `(value: number, options?: Intl.NumberFormatOptions) => string`                     | `formatNumber(1250000)` → `'۱٬۲۵۰٬۰۰۰'`                 |
| `formatMoney`     | `(value: number, opts?: { unit?: string }) => string`                               | `formatMoney(1250000)` → `'۱٬۲۵۰٬۰۰۰ تومان'`            |
| `numberToWords`   | `(value: number) => string`                                                         | `numberToWords(1250)` → `'هزار و دویست و پنجاه'`        |
| `formatDate`      | `(value: Date \| string \| number, options?: Intl.DateTimeFormatOptions) => string` | `formatDate('2026-12-01')` → `'۱۰ آذر ۱۴۰۵'`            |
| `parseJalaliDate` | `(value: string) => Date \| null`                                                   | `parseJalaliDate('۱۴۰۵/۰۹/۱۰')` → `Date` (`2026-12-01`) |
| `formatRelative`  | `(value: Date \| string \| number, now?: Date \| number) => string`                 | `formatRelative(threeHoursAgo)` → `'۳ ساعت پیش'`        |

`toLatinDigits`, `isISODate`, `toISODate`, और `parseISODate` को `@bonyad/ui/lib/persian` से भी री-एक्सपोर्ट किया गया है।

## मोबाइल लेआउट्स और स्कोप्ड लेबल ओवरराइड्स

768 CSS पिक्सल से कम पर बदलने वाले व्यवहार के लिए `useIsMobile` उपयोग करें। यह शुरुआती रेंडर पर `false` रिटर्न करता है, फिर इफेक्ट में व्यूपोर्ट पढ़ता है। लेआउट के लिए रिस्पॉन्सिव CSS इस्तेमाल करें ताकि पहला पेंट स्थिर रहे।

बाहरी लोकेल को बदले बिना किसी एक कंपोनेंट या सबट्री के अंदर बिल्ट-इन लेबल ओवरराइड करने के लिए `strings` के साथ `LocaleProvider` नेस्ट करें:

<!-- code 13 -->

## अगले कदम

- [स्टाइलिंग और थीमिंग](/docs/styling) में जानें कि लिपि-आधारित फॉन्ट स्टैक और लॉजिकल यूटिलिटीज़ कैसे काम करते हैं।
- [एक्सेसिबिलिटी](/docs/accessibility) में RTL/LTR कीबोर्ड नेविगेशन और स्क्रीन-रीडर नियम देखें।
- [Date Picker](/docs/ui/date-picker), [Money Input](/docs/ui/money-input) और [File Dropzone](/docs/ui/file-dropzone) के कंपोनेंट डॉक्स देखें।
