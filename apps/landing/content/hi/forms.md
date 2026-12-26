# फॉर्म और डायलॉग

`@bonyad/ravand/form` हर `@bonyad/ui` इनपुट को TanStack Form (`useAppForm`) से जोड़ता है, और `@bonyad/ravand/dialog` इम्परेटिव मोडल, पुष्टि प्रॉम्प्ट और रिस्पॉन्सिव फॉर्म डायलॉग देता है।

पेज और फॉर्म पूरी तरह अलग रहते हैं: एक बार फॉर्म कंपोनेंट लिखें और उसे या तो [`PageLayout`](/docs/panel) राउट के अंदर रेंडर करें या `FormDialog` के अंदर।

## स्कीमा और फॉर्म डिफ़ॉल्ट्स परिभाषित करें

Zod वैलिडेशन स्कीमा, फॉर्म वैल्यू टाइप, खाली डिफ़ॉल्ट्स और सर्वर-टू-फॉर्म मैपर को एक साथ `schemas.ts` में रखें:

<!-- code 1 -->

ध्यान दें कि `MoneyInput` और `NumberInput` `number | undefined` (खाली होने पर `undefined`) स्टोर करते हैं, इसलिए फॉर्म स्टेट वैलिडेशन से पहले खाली संख्यात्मक फील्ड्स की अनुमति देता है जबकि `orderFormSchema.parse(value)` सबमिट पर सख्ती से टाइप्ड संख्याएं बनाता है।

## रीयूज़ेबल फॉर्म कंपोनेंट बनाएं

`@bonyad/ravand/form` से `useAppForm`, `<Form form={form}>`, `<form.AppField>`, `<FormActions>` और `<form.SubmitButton />` इस्तेमाल करें। `@bonyad/ui` इनपुट्स को कभी हाथ से TanStack Form से न जोड़ें।

<!-- code 2 -->

ये हिस्से आपस में कैसे काम करते हैं:

- **अनिवार्य फील्ड संकेतक**: फील्ड्स Zod स्कीमा (`validators.onChange`, वरना `onSubmit`) की जांच करते हैं और अनिवार्य लेबल को अपने आप चिह्नित करते हैं (ओवरराइड करने के लिए स्पष्ट रूप से `required` पास करें, जैसे अनिवार्य `Checkbox` पर)।
- **वैलिडेशन एरर**: फील्ड को छूने या फॉर्म सबमिट करने के बाद एरर दिखते हैं।
- **बिना सहेजे बदलाव**: फॉर्म डर्टी होने पर `useLeaveGuard(form)` राउटर नेविगेशन पर पुष्टि `AlertDialog` खोलता है और ब्राउज़र का `beforeunload` प्रॉम्प्ट ट्रिगर करता है (सबमिट के दौरान और सफल सबमिट के बाद निष्क्रिय रहता है)।
- **निर्भर फील्ड्स**: निर्भर मान साफ करने के लिए TanStack Form के `listeners` और शर्त के आधार पर फील्ड्स दिखाने के लिए `form.Subscribe` उपयोग करें।
- **सबमिट बटन**: `form.SubmitButton` सबमिट होते समय स्पिनर और `aria-busy` दिखाता है और फॉर्म ID के जरिए अपने पेरेंट `<Form>` से जुड़ा रहता है, तब भी जब `FormActions` इसे पोर्टल करके डायलॉग फुटर में ले जाता है।

## उपलब्ध फॉर्म फील्ड्स

हर फील्ड shadcn का `Field` मार्कअप (`FieldLabel`, कंट्रोल, `FieldDescription`, `FieldError`) रेंडर करता है, `label`, `description` और `required` लेता है, और बाकी props अपने `@bonyad/ui` कंपोनेंट को फॉरवर्ड करता है:

| फील्ड                    | `@bonyad/ui` कंपोनेंट             | स्टोर होने वाला मान                     | प्रमुख अतिरिक्त props                               |
| ----------------------- | ------------------------------ | ------------------------------------- | ------------------------------------------------ |
| `field.Input`           | `@bonyad/ui/input`             | `string`                              | सभी `Input` props                                |
| `field.Textarea`        | `@bonyad/ui/textarea`          | `string`                              | सभी `Textarea` props                             |
| `field.PasswordInput`   | `@bonyad/ui/password-input`    | `string`                              | सभी `PasswordInput` props                        |
| `field.NumberInput`     | `@bonyad/ui/number-input`      | `number \| undefined`                 | `grouping`, `decimal`, `min`, `max`, `step`      |
| `field.MoneyInput`      | `@bonyad/ui/money-input`       | `number \| undefined`                 | `currency`, `unit`, `min`, `max`, `step`         |
| `field.Select`          | `@bonyad/ui/select`            | `string \| undefined`                 | `options`, `placeholder`, `disabled`             |
| `field.NativeSelect`    | `@bonyad/ui/native-select`     | `string \| undefined`                 | `options`, `placeholder`                         |
| `field.Combobox`        | `@bonyad/ui/combobox`          | `string \| string[] \| undefined`     | `options`, `multiple`, `placeholder`, `disabled` |
| `field.AsyncCombobox`   | `@bonyad/ui/combobox`          | `string \| undefined`                 | `query`, `getLabel`, `getValue`, `initialLabel`  |
| `field.Checkbox`        | `@bonyad/ui/checkbox`          | `boolean`                             | सहमति बॉक्स के लिए `required` पास करें               |
| `field.RadioGroup`      | `@bonyad/ui/radio-group`       | `string \| undefined`                 | `options`, `disabled`, `orientation`             |
| `field.Switch`          | `@bonyad/ui/switch`            | `boolean`                             | सभी `Switch` props                               |
| `field.Slider`          | `@bonyad/ui/slider`            | `number`                              | `min`, `max`, `step`, `disabled`, `format`       |
| `field.DatePicker`      | `@bonyad/ui/date-picker`       | `string` (ISO `"yyyy-MM-dd"` या `''`) | लोकेल कैलेंडर (`fa-IR` में जलाली, बाकी जगह ग्रेगोरियन)   |
| `field.DateRangePicker` | `@bonyad/ui/date-range-picker` | `{ from, to? } \| undefined`          | लोकेल अवधि (`fa-IR` में जलाली, बाकी जगह ग्रेगोरियन)   |
| `field.InputOTP`        | `@bonyad/ui/input-otp`         | `string` (लैटिन अंक)                    | `length`, `disabled`                             |
| `field.FileDropzone`    | `@bonyad/ui/file-dropzone`     | `File[]`                              | `dropTitle`, `accept`, `multiple`                |

`Select`, `NativeSelect`, `Combobox` और `RadioGroup` के लिए `options` एक `Record<string, string>` है जो मानों को लेबल से मैप करता है।

### सर्वर पर खोजे जाने वाले विकल्प (`AsyncCombobox`)

जब विकल्प किसी सर्च एंडपॉइंट से आएं तो `field.AsyncCombobox` इस्तेमाल करें। टाइपिंग 300 ms से डीबाउंस होती है और फेच होते समय पिछले विकल्प दिखते रहते हैं:

<!-- code 3 -->

एडिट फॉर्म पर `initialLabel` पास करें ताकि यूज़र के खोज टाइप करने से पहले मौजूदा ID का लेबल दिखे। पूरे props के लिए [फॉर्म फील्ड्स रेफरेंस](/docs/ravand/fields) देखें।

## ऐरे फील्ड्स और अलग सब-फॉर्म

दोहराए जाने वाले सेक्शनों को `withForm` और TanStack Form के `mode="array"` से अलग करें:

<!-- code 4 -->

## सर्वर एरर्स और म्यूटेशन फीडबैक

`onSubmit` के अंदर `save.mutateAsync(...)` को `try/catch` में रैप न करें और न ही `toast.success` कॉल करें:

1. सफलता पर, `createQueryClient` टोस्ट दिखाने और क्वेरीज़ रीफ्रेश करने के लिए म्यूटेशन के `meta.successMessage` और `meta.invalidates` पढ़ता है।
2. विफलता पर, `<Form>` रिजेक्ट हुए प्रॉमिस को पकड़ता है, `markErrorHandled(error)` कॉल करता है (जिससे `createQueryClient` से डुप्लिकेट टोस्ट नहीं आता), और एरर को आपके `ErrorsAdapter` को देता है:
   - यदि `errors.toFieldErrors(error)` एक मैप लौटाता है (जैसे `{ 'items[0].qty': 'موجودی کافی نیست' }`), तो हर संदेश सीधे उसके संबंधित फील्ड पर दिखता है और एडिट करने पर हट जाता है।
   - अन्यथा, `errors.toMessage(error)` फॉर्म के ऊपर डिस्ट्रक्टिव `Alert` में रेंडर होता है।

## कस्टम फॉर्म फील्ड्स

`useFieldProps()` और `@bonyad/ui/field` के साथ प्रोजेक्ट-विशेष फील्ड्स बनाएं, फिर उन्हें एक बार `ravandForm.extendForm` से रजिस्टर करें:

<!-- code 5 -->

<!-- code 6 -->

## एक ही फॉर्म को पेज और डायलॉग दोनों में इस्तेमाल करें

चूंकि `OrderForm` केवल फॉर्म रेंडर करता है, इसलिए राउट पेज इसे `PageLayout` में रैप करता है जबकि मोडल ठीक उसी कंपोनेंट को `FormDialog` में रैप करता है:

<!-- code 7 -->

<!-- code 8 -->

किसी भी बटन या इवेंट हैंडलर से इसे `showModal` के जरिए खोलें:

<!-- code 9 -->

`FormDialog` डेस्कटॉप पर `@bonyad/ui/dialog` और मोबाइल पर `@bonyad/ui/drawer` रेंडर करता है। यह फुटर में अपने आप कैंसल बटन जोड़ता है और `<FormActions>` को उस फुटर में पोर्टल करता है, इसलिए `FormDialog` के अंदर फॉर्म रेंडर करते समय `onCancel` न दें। हर `showModal` कॉल पिछला क्लोज़ एनीमेशन पूरा होने के बाद एक नया फॉर्म इंस्टेंस माउंट करता है।

पेज और डायलॉग की पूरी फाइलों के लिए [फॉर्म रेसिपी](/docs/recipes/form) देखें।

## कन्फर्मेशन और कस्टम मोडल

### `ConfirmButton`

जब किसी बटन को एसिंक एक्शन चलाने से पहले पुष्टि मांगनी हो, तो `ConfirmButton` इस्तेमाल करें। यह shadcn `AlertDialog` रेंडर करता है, `onConfirm` के पेंडिंग रहने तक बंद करना रोकता है, स्पिनर दिखाता है, एरर डायलॉग के अंदर दिखाता है (उन्हें हैंडल मार्क करके ताकि `createQueryClient` दो बार टोस्ट न करे), और सफलता पर बंद हो जाता है:

<!-- code 10 -->

विवरण के नीचे अतिरिक्त सामग्री (जैसे बल्क डिलीट में चुने गए आइटम्स की लिस्ट) रेंडर करने के लिए `details` पास करें।

### `showConfirm`

इम्परेटिव कोड (जैसे नेविगेशन गार्ड या कस्टम हैंडलर) से हाँ/नहीं का सवाल पूछने के लिए `showConfirm(...)` को await करें:

<!-- code 11 -->

### `modalDialogProps` के साथ कस्टम मोडल

`showModal(Modal, props)` के जरिए खुलने वाले किसी भी कस्टम shadcn `Dialog`, `AlertDialog`, `Sheet` या `Drawer` के लिए `modalDialogProps(useModal())` स्प्रेड करें। यह `open`, `onOpenChange` (`modal.hide()`) और `onOpenChangeComplete` (`modal.remove()`) को जोड़ता है:

<!-- code 12 -->

जब कॉलर को `await showModal(MyModal, props)` से रिटर्न वैल्यू चाहिए हो, तो `modal.hide()` से पहले `modal.resolve(value)` कॉल करें। पूरे सिग्नेचर के लिए [Form रेफरेंस](/docs/ravand/form) और [Dialog रेफरेंस](/docs/ravand/dialog) देखें।
