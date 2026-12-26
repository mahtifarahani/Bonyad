# शुरुआत करें

साझा फील्ड्स, वैलिडेशन, लोकेल-आधारित डेट पिकर और भाषा स्विच के साथ एक ऑर्डर फॉर्म बनाएं। जब यह चलने लगे, तो पूरा [Ravand एडमिन पैनल](/docs/panel) बनाने के लिए `@bonyad/ravand` जोड़ें।

पहले से React ऐप है? [पैकेज इंस्टॉल करें](#2-install-bonyad-ui-and-tailwind-css-v4) और अपना मौजूदा प्रोजेक्ट बनाए रखें। यदि आपकी टीम पहले से Bonyad इस्तेमाल करती है, तो सीधे [फॉर्म उदाहरण](#6-build-your-first-form) पर जाएं या [मौजूदा रोलआउट से जुड़ें](/docs/adoption)।

## आपको कौन-से पैकेज चाहिए?

दो पैकेज आपके ऐप में जाते हैं, और दो कोड लिखने वालों के लिए डेव टूल्स हैं (चारों एक ही वर्ज़न नंबर साझा करते हैं):

- **साइट या ऐप बनाना:** `@bonyad/ui` से शुरू करें। यदि आप AI असिस्टेंट (Claude Code, Cursor, Codex, ...) से कोड लिखते हैं, तो उसकी MCP कॉन्फ़िग में `@bonyad/ui-mcp` भी जोड़ें। आपका ऐप इसके बिना भी चलता है, और MCP पैकेज कॉन्फ़िगर किए बिना सिर्फ इंस्टॉल करने से कुछ नहीं होता।
- **एडमिन पैनल बनाना:** `@bonyad/ui` के साथ `@bonyad/ravand` जोड़ें (जो राउट्स, टेबल, फॉर्म, लेआउट्स और डायलॉग के साथ `@bonyad/ui` को पूरा करता है) और साथ में `@bonyad/ravand-mcp` (CLI और MCP सर्वर)। पैनल में दोनों पैकेज इस्तेमाल होते हैं, इसलिए AI असिस्टेंट के लिए `@bonyad/ui-mcp` और `@bonyad/ravand-mcp` **दोनों** कॉन्फ़िगर करें (`@bonyad/ravand-mcp` में UI कंपोनेंट्स नहीं होते)। [एडमिन पैनल बनाएं](/docs/panel) और [एजेंट्स, MCP सर्वर, CLI और Sketch](/docs/agents) देखें।

## ज़रूरी आवश्यकताएं

- **Node.js** 24 (नीचे दिए Vite सेटअप के लिए अनुशंसित)
- **React** 19 (`react` और `react-dom` `^19.0.0`)
- **Tailwind CSS** v4 (`tailwindcss` `^4.3.0`)

## 1. Vite React TypeScript ऐप बनाएं

यदि आपके पास पहले से प्रोजेक्ट नहीं है, तो Vite से नया बनाएं:

<!-- code 1 -->

आप चाहें तो `npm` या `yarn` भी इस्तेमाल कर सकते हैं; बस नीचे की कमांड्स में अपना पैकेज मैनेजर बदल दें।

## 2. `@bonyad/ui` और Tailwind CSS v4 इंस्टॉल करें

`@bonyad/ui`, इसकी आइकन लाइब्रेरी (`@tabler/icons-react`), अपने कोड में क्लास मर्जिंग और वेरिएंट्स के लिए `tailwind-variants`, और Tailwind v4 Vite प्लगइन इंस्टॉल करें:

<!-- code 2 -->

यदि आप AI असिस्टेंट से कोड लिखते हैं, तो उसकी MCP कॉन्फ़िग में `@bonyad/ui-mcp` भी जोड़ें:

<!-- code 3 -->

## 3. Vite में Tailwind प्लगइन चालू करें

`vite.config.ts` में `react()` के साथ `tailwindcss()` रजिस्टर करें:

<!-- code 4 -->

## 4. स्टाइलशीट इम्पोर्ट करें

`src/index.css` के पूरे कोड को इस एक इम्पोर्ट से बदलें:

<!-- code 5 -->

सुनिश्चित करें कि `src/main.tsx` में `./index.css` इम्पोर्ट हो।

`@bonyad/ui/styles.css` एकमात्र स्टाइलशीट है जो आपके ऐप को चाहिए। इसमें पहले से शामिल हैं:

- `@import "tailwindcss"`, `tw-animate-css` और shadcn की Tailwind यूटिलिटीज़
- `@source '../'` ताकि Tailwind अपने आप `node_modules` के अंदर `@bonyad/ui` के कंपोनेंट्स स्कैन कर सके
- लाइट और डार्क OKLCH थीम टोकन, रेडियस, एलिवेशन शैडो और मोशन टोकन
- बंडल किया हुआ `YekanBakh` वेरिएबल फॉन्ट (`100`–`900`)
- इंटरैक्टिव कंट्रोल्स के लिए टैक्टाइल सरफेस पॉलिश और पॉइंटर-कर्सर डिफ़ॉल्ट्स

`@import "tailwindcss";` या `@bonyad/ui` के लिए अलग से `@source` डायरेक्टिव **न जोड़ें**; ऐसा करने से Tailwind का आउटपुट दो बार बनता है और कैस्केड क्रम बिगड़ जाता है।

## 5. डॉक्यूमेंट भाषा, दिशा और रूट प्रोवाइडर्स सेट करें

Bonyad किसी भी भाषा में RTL या LTR काम करता है। पढ़ने की दिशा (`<html dir>` और `DirectionProvider`) और भाषा (`<html lang>` और `LocaleProvider`) अलग-अलग सेट होती हैं। बिना प्रोवाइडर के, कंपोनेंट्स डिफ़ॉल्ट रूप से अंग्रेजी (`en-US`), बाएं से दाएं चलते हैं।

`index.html` अपडेट करें:

<!-- code 6 -->

फारसी RTL ऐप के लिए इसकी जगह `<html lang="fa" dir="rtl">` इस्तेमाल करें।

इसके बाद, `src/main.tsx` में अपने ऐप को [`DirectionProvider`](/docs/ui/direction), `LocaleProvider`, [`TooltipProvider`](/docs/ui/tooltip) और [`Toaster`](/docs/ui/sonner) में रैप करें:

<!-- code 7 -->

`DirectionProvider`, Base UI की पढ़ने की दिशा कॉन्फ़िगर करता है और दिशा-आधारित कंपोनेंट्स (जैसे [`Calendar`](/docs/ui/calendar), [`Carousel`](/docs/ui/carousel), [`Sidebar`](/docs/ui/sidebar), [`Sheet`](/docs/ui/sheet) और [`Toaster`](/docs/ui/sonner)) को सिंक में रखता है। `LocaleProvider` बिल्ट-इन कंपोनेंट लेबल, अंक, कैलेंडर और करेंसी को स्वतंत्र रूप से सेट करता है (फारसी, जर्मन और अन्य भाषाओं के लिए [भाषाएं और दिशा](/docs/persian) देखें)।

> यदि आप `@bonyad/ravand` के साथ एडमिन पैनल बना रहे हैं, तो `RavandProvider` आपके लिए `DirectionProvider`, `LocaleProvider`, `TooltipProvider` और `Toaster` खुद रेंडर कर देता है। [एडमिन पैनल बनाएं](/docs/panel) देखें।

## 6. अपना पहला फॉर्म बनाएं

`src/App.tsx` को नीचे दिए उदाहरण से बदलें। यह दिखाता है:

- `<html>`, `DirectionProvider` और `LocaleProvider` के साथ सिंक्रोनाइज़्ड डायनामिक भाषा, RTL/LTR (`localeDirection` के जरिए) और लाइट/डार्क स्विचिंग
- [`Field`](/docs/ui/field), `FieldLabel`, `FieldDescription` और `FieldError` के साथ एक्सेसिबल फॉर्म फील्ड्स
- RTL पेज के अंदर एक LTR ईमेल फील्ड (`dir="ltr"`)
- लोकेल-आधारित [`MoneyInput`](/docs/ui/money-input) (फारसी, अरबी और लैटिन अंक स्वीकारता है और `number | null` देता है)
- लोकेल-आधारित [`DatePicker`](/docs/ui/date-picker) (`en-US` में ग्रेगोरियन, `fa-IR` में जलाली, हमेशा ISO `"yyyy-MM-dd"` स्ट्रिंग देता है)
- लॉजिकल Tailwind यूटिलिटीज़ (`ms-auto`, `text-start`) और सिमेंटिक थीम टोकन

<!-- code 8 -->

`pnpm dev` चलाएं, लोकल सर्वर URL खोलें, और राशि फील्ड में फारसी अंक (`۲۵۰۰۰۰۰`) टाइप करके, कीबोर्ड से जलाली तारीख चुनकर और RTL/LTR व लाइट/डार्क मोड टॉगल करके देखें।

## मुख्य नियम

यदि आप पहले से shadcn/ui जानते हैं, तो लगभग सब कुछ सीधे लागू होता है। इन पांच नियमों को ध्यान में रखें:

### 1. हर कंपोनेंट के लिए एक सबपाथ इम्पोर्ट

कोई रूट `@bonyad/ui` बैरल एक्सपोर्ट नहीं है। हर कंपोनेंट को उसके अपने सबपाथ से इम्पोर्ट करें:

<!-- code 9 -->

| shadcn/ui                          | `@bonyad/ui`                  |
| ---------------------------------- | ----------------------------- |
| `@/components/ui/<name>`           | `@bonyad/ui/<name>`           |
| `@/hooks/use-mobile`               | `@bonyad/ui/hooks/use-mobile` |
| `@/lib/utils` से `cn`               | `tailwind-variants` से `cn`    |
| `class-variance-authority` से `cva` | `tailwind-variants` से `tv`    |

### 2. `asChild` के बजाय Base UI का `render` prop

`@bonyad/ui`, Radix UI नहीं बल्कि Base UI प्रिमिटिव्स उपयोग करता है। इसमें कोई `asChild` prop नहीं होता। ट्रिगर और पॉलीमॉर्फिक एलिमेंट्स को `render` prop से कंपोज़ करें:

<!-- code 10 -->

जब `render` किसी [`Button`](/docs/ui/button) को नॉन-बटन एलिमेंट (`a`, `span`, या राउटर `Link`) से बदलता है, तो हमेशा `nativeButton={false}` पास करें ताकि Base UI कीबोर्ड और ARIA सिमेंटिक्स सही रखे।

### 3. `data-icon` के साथ Tabler आइकन

`@tabler/icons-react` इस्तेमाल करें। बटनों और बैज के अंदर शुरुआती या अंतिम आइकन पर `data-icon="inline-start"` या `data-icon="inline-end"` लगाएं ताकि RTL और LTR दोनों में स्पेसिंग अपने आप सेट हो जाए:

<!-- code 11 -->

### 4. केवल लॉजिकल CSS क्लासेस

`ml-`, `right-` या `text-left` जैसी फिजिकल क्लासेस के बजाय `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `border-s`, `rounded-e-*` और `text-start` लिखें। पूरी मैपिंग के लिए [स्टाइलिंग और थीमिंग](/docs/styling) देखें।

### 5. किसी एक कंपोनेंट को लोकल कस्टमाइज़ करना

कभी भी `node_modules/@bonyad/ui` की फाइलें एडिट न करें। यदि किसी एक ऐप को किसी खास कंपोनेंट के लिए कस्टम मार्कअप चाहिए, तो Bonyad के प्रीसेट कॉन्फ़िग (`@bonyad/ui/configs/components.json`, जो `base-vega` स्टाइल, `rtl: true` और `tabler` आइकन इस्तेमाल करता है) के साथ shadcn CLI से उसे अपने प्रोजेक्ट में कॉपी करें:

<!-- code 12 -->

फिर अपनी लोकल कॉपी को एडिट करें और बाकी सभी कंपोनेंट्स को `@bonyad/ui/<name>` से इम्पोर्ट करते रहें।

## सामान्य गलतियाँ

- **सीधे `@bonyad/ui` से इम्पोर्ट करना:** `@bonyad/ui` में कोई रूट एंट्री नहीं है। हमेशा `@bonyad/ui/<name>` से इम्पोर्ट करें (जैसे `@bonyad/ui/button`)।
- **`tailwindcss` दो बार इम्पोर्ट करना:** `@bonyad/ui/styles.css` में पहले से `@import "tailwindcss"` है। किसी भी डुप्लिकेट `@import "tailwindcss"` को हटाने से यूटिलिटी क्रम और थीम ओवरराइड खराब होने से बचते हैं।
- **`dir` और `DirectionProvider` का बेमेल होना, या `LocaleProvider` छूट जाना:** `DirectionProvider` का `direction` prop डिफ़ॉल्ट रूप से `"ltr"` होता है और यह सिर्फ लेआउट व ऐरो कीज़ नियंत्रित करता है। यदि `<DirectionProvider direction="rtl">` के बिना `<html dir="rtl">` सेट हो, तो मेनू, शीट, साइडबार और कैलेंडर गलत तरफ खुलेंगे। बिल्ट-इन स्ट्रिंग्स, अंक, करेंसी और कैलेंडर को फारसी या किसी अन्य भाषा में बदलने के लिए साथ में `LocaleProvider` माउंट करें।
- **`asChild` का उपयोग करना:** Base UI `asChild` को अनदेखा करता है या एरर देता है। इसके बजाय `render={<... />}` उपयोग करें।
- **`lucide-react`, `cva`, `clsx`, या `tailwind-merge` इस्तेमाल करना:** `@tabler/icons-react` और `tailwind-variants` से `cn` / `tv` को मानक बनाएं।
- **कच्चे हेक्स या पैलेट रंग (`text-emerald-600`) इस्तेमाल करना:** स्थिति दिखाने के लिए [`Badge`](/docs/ui/badge) का `color` (`success`, `warning`, `info`, `destructive`) इस्तेमाल करें, और `bg-card` व `text-muted-foreground` जैसे सिमेंटिक टोकन अपनाएं।

## अगले कदम

- [स्टाइलिंग और थीमिंग](/docs/styling) में जानें कि टोकन, फॉन्ट, डार्क मोड और लॉजिकल यूटिलिटीज़ कैसे काम करते हैं।
- [भाषाएं और दिशा](/docs/persian) में भाषा सेटअप, लोकेल-आधारित तारीख/संख्या/राशि इनपुट्स और फारसी हेल्पर्स देखें।
- [एक्सेसिबिलिटी](/docs/accessibility) में WCAG 2.2 AA अभ्यास और कीबोर्ड पैटर्न की समीक्षा करें।
- पूरा डेटा-आधारित एडमिन इंटरफ़ेस बना रहे हैं? [एडमिन पैनल बनाएं](/docs/panel) देखें।
- [Button](/docs/ui/button), [Field](/docs/ui/field) और [Date Picker](/docs/ui/date-picker) से शुरू करके कंपोनेंट रेफरेंस देखें।
