# Ravand के साथ एडमिन पैनल बनाएं

`@bonyad/ravand` एडमिन पैनल बनाने के लिए `@bonyad/ui` को पूरा करता है। यह TanStack Router, TanStack Query, TanStack Table और TanStack Form को `@bonyad/ui` से जोड़ता है: TanStack की फैक्ट्रीज़ को पहले से तैयार करता है और TanStack APIs को छिपाए बिना पैनल क्रोम, ऑथेंटिकेशन गार्ड्स, URL-आधारित लिस्ट, फॉर्म फील्ड्स और इम्परेटिव डायलॉग जोड़ता है। **`@bonyad/ravand` के साथ `@bonyad/ui` आवश्यक है**।

हर फीचर को उसके अलग मॉड्यूल सबपाथ से इम्पोर्ट करें; कोई रूट एक्सपोर्ट नहीं है:

| सबपाथ                    | उद्देश्य                                                                           | रेफरेंस                                 |
| ------------------------ | ------------------------------------------------------------------------------- | ------------------------------------ |
| `@bonyad/ravand/app`     | `RavandProvider`, `createQueryClient`, `ErrorsAdapter`                          | [App रेफरेंस](/docs/ravand/app)         |
| `@bonyad/ravand/router`  | टाइप्ड `staticData`, `guard()`, `useCan`, `useMenu`, `useBreadcrumbs`, डिफ़ॉल्ट पेज | [Router रेफरेंस](/docs/ravand/router)   |
| `@bonyad/ravand/layouts` | `MainLayout`, `MainLayoutError`, `PageLayout`, `TabLayout`                      | [Layouts रेफरेंस](/docs/ravand/layouts) |
| `@bonyad/ravand/table`   | `useAppTable`, `tableSearch`, `useTableSearch`, डेटा-टेबल पार्ट्स और सेल्स            | [Table रेफरेंस](/docs/ravand/table)     |
| `@bonyad/ravand/form`    | `useAppForm`, `Form`, `FormActions`, `useLeaveGuard`, बाउंड `field.*` इनपुट्स      | [Form रेफरेंस](/docs/ravand/form)       |
| `@bonyad/ravand/dialog`  | `createModal`, `showModal`, `FormDialog`, `ConfirmButton`, `showConfirm`        | [Dialog रेफरेंस](/docs/ravand/dialog)   |

## इंस्टॉल और कॉन्फ़िगर करें

यदि आपने अभी `@bonyad/ui` कॉन्फ़िगर नहीं किया है, तो [अपनी पहली स्क्रीन बनाएं](/docs/start) से शुरुआत करें। फिर `@bonyad/ravand` (`@bonyad/ui` और TanStack पीयर डिपेंडेंसीज़ के साथ) तथा `ravand` CLI (`ravand add`, `ravand check`) के लिए `@bonyad/ravand-mcp` जोड़ें:

<!-- code 1 -->

यदि आप AI असिस्टेंट (Claude Code, Cursor, Codex, ...) से कोड लिखते हैं, तो उसकी कॉन्फ़िग में **दोनों** MCP सर्वर जोड़ें। पैनल `@bonyad/ui` और `@bonyad/ravand` दोनों का उपयोग करता है, और `@bonyad/ravand-mcp` में UI कंपोनेंट्स नहीं होते (`.mcp.json` के लिए [एजेंट्स, MCP सर्वर, CLI और Sketch](/docs/agents) देखें):

<!-- code 2 -->

अपने ऐप की CSS एंट्री (जैसे `src/styles/index.css`) में दोनों स्टाइलशीट एक बार इम्पोर्ट करें। `@bonyad/ui/styles.css` में Tailwind पहले से शामिल है, इसलिए दोबारा `@import "tailwindcss"` न जोड़ें।

<!-- code 3 -->

TanStack Router Vite प्लगइन को `routeToken: '__layout'` के साथ कॉन्फ़िगर करें ताकि फोल्डर लेआउट फाइलें `__layout.tsx` इस्तेमाल करें:

<!-- code 4 -->

## एरर एडाप्टर और क्वेरी क्लाइंट

बैकएंड एरर पार्सिंग को एक फाइल (`src/modules/Panel/errors.ts`) में रखें ताकि फॉर्म, टेबल, कन्फर्म डायलॉग और टोस्ट एक ही मैपिंग साझा करें:

<!-- code 5 -->

इस एडाप्टर को `createQueryClient({ errors })` में पास करें। यह पैनल डिफ़ॉल्ट्स के साथ एक मानक TanStack `QueryClient` रिटर्न करता है:

- क्वेरीज़ विंडो फोकस पर रीफेच नहीं होतीं, HTTP 4xx एरर्स पर कभी रीट्राई नहीं करतीं (`errors.toStatus` के जरिए), और अन्य विफलताओं पर अधिकतम दो बार रीट्राई करती हैं।
- म्यूटेशन्स कभी रीट्राई नहीं होते।
- सफल म्यूटेशन्स `meta.successMessage` (Sonner टोस्ट दिखाता है) और `meta.invalidates` (हर क्वेरी की को इनवैलिडेट करके उसके पूरा होने का इंतज़ार करता है) पढ़ते हैं।
- विफल म्यूटेशन्स एक एरर टोस्ट दिखाते हैं, जब तक `meta.errorMessage === false` न हो, `errors.toFieldErrors(error)` ने फील्ड एरर्स न लौटाए हों, या एरर को `markErrorHandled(error)` से हैंडल मार्क न किया गया हो (जिसे Ravand के `Form` और `ConfirmButton` खुद कॉल करते हैं)।

<!-- code 6 -->

किसी भी TanStack `QueryClientConfig` विकल्प को ओवरराइड करने के लिए `createQueryClient({ errors, config })` को `config` पास करें।

## ऑथ और टाइप्ड अनुमतियाँ

Ravand कोई टोकन या यूज़र स्टेट स्टोर नहीं करता। इसके बजाय, `@bonyad/ravand/router` पर मॉड्यूल ऑगमेंटेशन के जरिए एक बार अपना अनुमति यूनियन घोषित करें ताकि `staticData.permission` या `useCan()` में टाइपिंग की गलती TypeScript कम्पाइलेशन में पकड़ी जाए, और एक `RavandAuth` ऑब्जेक्ट एक्सपोज़ करें:

<!-- code 7 -->

राउट गार्ड्स केवल क्लाइंट नेविगेशन नियंत्रित करते हैं। अपने बैकएंड एंडपॉइंट्स पर भी अनुमतियाँ हमेशा लागू करें।

## राउटर और रूट प्रोवाइडर

`src/router.ts` में क्वेरी क्लाइंट और राउटर बनाएं, राउटर कॉन्टेक्स्ट के रूप में `{ queryClient, auth }` पास करें और Ravand के डिफ़ॉल्ट `PendingPage`, `ErrorPage` और `NotFoundPage` रजिस्टर करें:

<!-- code 8 -->

`src/main.tsx` में Zod का लोकेल कॉन्फ़िगर करें (फारसी वैलिडेशन संदेशों के लिए `z.config(z.locales.fa())`) और `RouterProvider` के चारों ओर `QueryClientProvider` रेंडर करें:

<!-- code 9 -->

`src/routes/__root.tsx` में, राउटर के अंदर `RavandProvider` माउंट करें। इससे `showModal` से इम्परेटिव रूप से खुलने वाले मोडल `Link`, `useNavigate` और अन्य राउटर हुक्स कॉल कर सकते हैं।

<!-- code 10 -->

`RavandProvider` एक ही जगह `DirectionProvider`, `LocaleProvider`, `ThemeProvider`, `HotkeysProvider`, `ErrorsContext`, `ModalProvider` और Sonner का `Toaster` माउंट करता है; इन्हें अलग से दोबारा माउंट न करें। इसका डिफ़ॉल्ट `locale="en-US"` और `dir={localeDirection(locale)}` (`"ltr"`) होता है। फारसी RTL पैनल के लिए `<html lang="fa" dir="rtl">` सेट करें और `locale="fa-IR"` पास करें। किसी अन्य भाषा (जैसे जर्मन) के लिए `locale="de-DE"`, `currency="EUR"`, `strings` (Ravand के टेक्स्ट) और `uiStrings` (`@bonyad/ui` के टेक्स्ट) पास करें; छूटी हुई कीज़ अंग्रेजी पर लौटती हैं। [भाषाएं और दिशा](/docs/persian) देखें।

## सुरक्षित लेआउट और गार्ड्स

पाथलेस सुरक्षित लेआउट राउट `src/routes/(app)/__layout.tsx` पर एक बार `guard()` लगाएं:

<!-- code 11 -->

`md` से नीचे Apple iOS सेफ-एरिया सपोर्ट (`viewport-fit=cover`) वाला एनिमेटेड मोबाइल बॉटम नेविगेशन बार (`variant: 'floating' | 'docked'`, `maxItems`, `showMore`, `labelVisibility`) चालू करने के लिए `MainLayout` और `MainLayoutError` पर वैकल्पिक `bottomNavigation` पास करें। अतिरिक्त मेनू आइटम "अधिक" बटन में चले जाते हैं जो मोबाइल साइडबार शीट खोलता है, और राउट्स `staticData.menu.bottom` से इसमें शामिल या बाहर हो सकते हैं।

`/(app)` के अंतर्गत हर नेविगेशन पर:

1. यदि `auth.isAuthenticated()` का मान `false` है, तो `guard()` `${auth.loginPath}?redirect=<encoded current href>` पर रीडायरेक्ट थ्रो करता है।
2. यह हर मैच हुए राउट की `staticData.permission` जांचता है। यदि कोई भी `auth.can(permission)` में विफल हो, तो `AccessDeniedError` थ्रो करता है।
3. `MainLayoutError`, `ErrorPage` को `MainLayout` के अंदर रैप करता है, ताकि "पहुंच अस्वीकृत" स्क्रीन पर भी साइडबार दिखता रहे और यूज़र कहीं और जा सके।

`auth.isAuthenticated()` तुरंत जवाब देता है। अगर सेशन किसी रिक्वेस्ट के बाद ही लौटता है (मेमरी में रखा टोकन या रिफ़्रेश कुकी), तो पेज रीलोड करने पर साइन-इन यूज़र भी साइन-आउट माना जाएगा। `ready` दें, ताकि `guard()` पहले उसका इंतज़ार करे। हर बार वही promise लौटाएँ, क्योंकि `guard()` उसे हर नेविगेशन से पहले कॉल करता है। कोई साइन-इन न हो तो `refreshSession` सामान्य रूप से पूरा हो, और केवल रिक्वेस्ट के विफल होने पर एरर दे: तब राउट अपना एरर पेज दिखाता है।

<!-- code 12 -->

पेज कंपोनेंट्स के अंदर राउट पहुंच की जांच दोबारा न लिखें; केवल कंडीशनल UI एलिमेंट्स जैसे एक्शन बटन या कॉलम के लिए `useCan()` का उपयोग करें:

<!-- code 13 -->

डेमो ऐप की पूरी फाइलों के लिए [सेटअप रेसिपी](/docs/recipes/setup) और [अस्वीकृत राउट रेसिपी](/docs/recipes/denied) देखें।

## राउट मेटाडेटा और लेआउट्स

`@bonyad/ravand/router`, TanStack Router के `StaticDataRouteOption` में पांच फील्ड जोड़ता है:

| फील्ड                                                                                      | कौन इस्तेमाल करता है                                                                                       |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `title?: string`                                                                          | साइडबार लेबल, टैब लेबल, ब्रेडक्रंब्स (`useBreadcrumbs`), `PageLayout` हेडिंग और `document.title`                  |
| `icon?: RouteIcon`                                                                        | `useMenu()` के जरिए `MainLayout` में रेंडर होने वाला Tabler आइकन                                              |
| `permission?: Permission`                                                                 | `guard()` द्वारा लागू; बिना अनुमति वाले राउट्स `useMenu()` और `TabLayout` से छिप जाते हैं                        |
| `menu?: { order?: number; bottom?: boolean; shortTitle?: string; badge?: ComponentType }` | बिना पैरामीटर वाले राउट को आरोही क्रम में साइडबार में जोड़ता है; `badge` शीर्षक के पास एक कंपोनेंट दिखाता है, जैसे गिनती |
| `tab?: { order?: number; badge?: ComponentType }`                                         | चाइल्ड राउट को उसके पेरेंट के `TabLayout` में लिंक टैब के रूप में जोड़ता है                                             |

### सेक्शन लेआउट (`__layout.tsx`)

फोल्डर की `__layout.tsx` हर चाइल्ड राउट के लिए साझा ब्रेडक्रंब शीर्षक और सेक्शन-व्यापी अनुमति सेट करती है:

<!-- code 14 -->

नेस्टेड राउट्स को बिना `orders.tsx` लेआउट वाली फ्लैट डॉटेड फाइलों (जैसे `orders.new.tsx`) के बजाय `__layout.tsx` वाले फोल्डरों में रखें, वरना TanStack Router प्लगइन जेनरेटर का बग ट्रिगर होता है।

### MainLayout

`MainLayout`, `useMenu()` से भरा shadcn का `Sidebar` (मोबाइल पर `Sheet`) और `SidebarTrigger` के साथ `SidebarInset` हेडर रेंडर करता है। साइडबार हेडर के लिए `brand` और यूज़र मेनू या कमांड ट्रिगर जैसे टॉप-बार कंट्रोल्स के लिए `toolbar` पास करें।

### PageLayout

`PageLayout` केवल पेज क्रोम रेंडर करता है: नेस्टेड राउट होने पर `useBreadcrumbs()` से `Breadcrumb` ट्रेल (लेआउट और उसके इंडेक्स राउट के लगातार समान शीर्षक एक में सिमट जाते हैं), पेज का `<h1>`, वैकल्पिक `description`, `actions`, और `children`। यह `document.title` भी अपडेट करता है। जो लिस्ट `useRememberList('orders', search)` कॉल करती है, उसके ब्रेडक्रंब लिंक उसे पिछले फ़िल्टर, सॉर्टिंग और पेज के साथ खोलते हैं।

<!-- code 15 -->

चैट, मैप या बोर्ड के लिए `fill` पेज को ठीक स्क्रीन जितना ऊँचा बनाता है। स्क्रॉल होने वाले हिस्से को `min-h-0 flex-1 overflow-y-auto` दें:

<!-- code 16 -->

### TabLayout

`TabLayout` को ऐसे पेरेंट राउट के कंपोनेंट के रूप में इस्तेमाल करें जिसके चाइल्ड राउट्स `staticData.tab` घोषित करते हैं। हर टैब एक असली `<Link>` रेंडर करता है ताकि टैब्स के URL हों, ब्राउज़र हिस्ट्री काम करे, और जिन टैब्स की `permission` `useCan()` में फेल हो वे छिप जाएं जबकि `guard()` सीधे URL पहुंच को भी रोके।

<!-- code 17 -->

<!-- code 18 -->

चाइल्ड राउट्स `staticData.tab` घोषित करते हैं और केवल अपनी टैब सामग्री रेंडर करते हैं (दूसरे `PageLayout` के बिना):

<!-- code 19 -->

पूरे काम करते डिटेल व्यू के लिए [टैब्स रेसिपी](/docs/recipes/tabs) देखें।

## सुझायी गई प्रोजेक्ट संरचना

Ravand पैनल राउटिंग फाइलों को पतला रखते हैं और फीचर लॉजिक को रिकर्सिव `src/modules/<Feature>/` फोल्डरों में रखते हैं:

<!-- code 20 -->

[`ravand check`](/docs/agents) द्वारा लागू किए जाने वाले मुख्य नियम:

- राउट फाइलें केवल `Route` एक्सपोर्ट करती हैं; कोई हुक, कंपोनेंट या डेटा-फेचिंग फंक्शन नहीं।
- पेज राउट फाइलें इम्पोर्ट करने के बजाय `getRouteApi(...)` से पैराम्स और सर्च पढ़ते हैं।
- मुख्य फीचर पेज `modules/<Feature>/Page.tsx` में रहते हैं (`<Feature>Page` एक्सपोर्ट करते हुए); चाइल्ड पेज रिकर्सिव PascalCase सब-मॉड्यूल्स `modules/<Feature>/modules/<Sub>/Page.tsx` में रहते हैं (`<Feature><Sub>Page` एक्सपोर्ट करते हुए, एकवचन की अनुमति है)।
- हर कंपोनेंट `components/<Name>/<Name>.tsx` में `index.ts` बैरल एक्सपोर्ट के साथ रहता है (कॉपी किए `components/ui` के बाहर)।
- केवल `modules/<Feature>/api.ts` (या सब-मॉड्यूल `api.ts`) और `modules/API/` ही HTTP क्लाइंट या `fetch` कॉल करते हैं।
- मॉड्यूल्स के बीच (और साझा `@/components`, `@/hooks`, `@/utils`) इम्पोर्ट्स `@/...` से और एक ही फीचर मॉड्यूल के भीतर रिलेटिव पाथ से करें।

## अगले कदम

- [लिस्ट और टेबल](/docs/lists) में URL-आधारित टेबल और पेजिनेशन बनाएं।
- [फॉर्म और डायलॉग](/docs/forms) में रीयूज़ेबल फॉर्म, वैलिडेशन और डायलॉग बनाएं।
- [MCP सर्वर, CLI और Sketch](/docs/agents) के साथ फीचर्स स्कैफोल्ड करें और नियमों की स्वचालित जांच करें।
