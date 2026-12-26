# लिस्ट और टेबल

`@bonyad/ravand/table`, TanStack Table v9 (`createTableHook`) को TanStack Router सर्च पैरामीटर्स और `@bonyad/ui` डेटा-टेबल कंपोनेंट्स के साथ जोड़ता है। फिल्टर, सॉर्टिंग और पेजिनेशन URL में रहते हैं ताकि पेज रीलोड, ब्राउज़र हिस्ट्री और साझा किए गए लिंक्स ठीक वही लिस्ट व्यू बनाए रखें।

## सर्वर लिस्ट आपस में कैसे जुड़ती है

हर सर्वर-आधारित लिस्ट एक चार-चरणीय प्रवाह का पालन करती है:

1. `schemas.ts` में `tableSearch(...)` से **URL कॉन्ट्रैक्ट घोषित करें**।
2. राउट पर `validateSearch` और `search: { middlewares: tableSearchMiddlewares(schema) }` से **सर्च पैराम्स को वैलिडेट और साफ करें**।
3. `api.ts` में `queryOptions` का उपयोग करके **सर्च पैराम्स को API आर्ग्युमेंट्स में मैप करें**।
4. `Page.tsx` में `useTableSearch(route, schema)` को `useAppTable(...)` में स्प्रेड करके **राउट को टेबल से जोड़ें**।

फिल्टर, सॉर्ट क्रम या पेज नंबर कभी भी React `useState` में स्टोर न करें।

## `tableSearch` के साथ URL स्कीमा परिभाषित करें

`tableSearch()` फिल्टर, सॉर्टिंग और पेजिनेशन को कवर करने वाला एक Zod स्कीमा रिटर्न करता है। अमान्य क्वेरी स्ट्रिंग मान राउट को तोड़ने के बजाय अपने आप डिफ़ॉल्ट पर लौट जाते हैं।

<!-- code 1 -->

### समर्थित फिल्टर स्कीमा

`table.DataTableToolbar` हर फिल्टर के Zod टाइप और `.meta({ label, options, placeholder })` को पढ़कर उससे मेल खाता कंट्रोल जेनरेट करता है:

| स्कीमा                               | टूलबार कंट्रोल                                                       | URL मान                           |
| ----------------------------------- | ----------------------------------------------------------------- | --------------------------------- |
| `z.string().optional()`             | डीबाउंस्ड टेक्स्ट सर्च इनपुट                                             | `q=ORD-1001`                      |
| `z.enum([...]).optional()`          | सिंगल-सिलेक्ट ड्रॉपडाउन (`options` मानों को लेबल से मैप करता है)           | `status=paid`                     |
| `z.array(z.enum([...])).optional()` | फैसेटेड मल्टी-सिलेक्ट पॉपओवर                                            | `status=["paid","pending"]`       |
| `z.boolean().optional()`            | हाँ/नहीं सिलेक्ट                                                      | `active=true`                     |
| `z.number().optional()`             | `NumberInput`                                                     | `minTotal=500000`                 |
| `dateRange().optional()`            | `DateRangePicker` (लोकेल कैलेंडर: `fa-IR` में जलाली, बाकी जगह ग्रेगोरियन) | `createdAt=2026-01-01~2026-01-31` |

`tableSearch` विकल्प:

- `filters`: URL की से Zod स्कीमा का मैप।
- `sort`: अनुमत सॉर्ट फील्ड नाम (`sort=total` आरोही, `sort=-total` अवरोही)।
- `defaultSort`: फॉलबैक सॉर्ट स्ट्रिंग जैसे `'-createdAt'`।
- `pageSize`: प्रति पेज डिफ़ॉल्ट रो (डिफ़ॉल्ट `20`)।
- `pageSizes`: पेजिनेशन सिलेक्टर में दिखने वाले विकल्प (डिफ़ॉल्ट `[10, 20, 50, 100]`)।
- `pagination`: `'offset'` (डिफ़ॉल्ट, 1-आधारित `page`) या `'cursor'` (`cursor` स्ट्रिंग)।

## राउट पर स्कीमा जोड़ें

`validateSearch` में `ordersSearch` पास करें और `tableSearchMiddlewares(ordersSearch)` रजिस्टर करें। मिडलवेयर डिफ़ॉल्ट मान (`page=1`, डिफ़ॉल्ट `pageSize` और `defaultSort`) हटा देता है ताकि लिंक छोटे रहें (`/orders?page=1&pageSize=10&sort=-createdAt` के बजाय `/orders`)।

<!-- code 2 -->

## सर्च स्टेट को अपने API पर मैप करें

क्वेरी-स्ट्रिंग ट्रांसलेशन को `api.ts` में रखें ताकि बैकएंड पैरामीटर के नाम कभी पेजों में न फैलें। `dateRange()` स्ट्रिंग को `{ from, to? }` में बांटने के लिए `parseDateRange()` उपयोग करें:

<!-- code 3 -->

## कॉलम और सेल्स परिभाषित करें

`createAppColumnHelper<T>()` से कॉलम बनाएं, जो Ravand के पहले से रजिस्टर्ड हेडर और सेल कंपोनेंट्स देता है:

<!-- code 4 -->

कॉलम विवरण:

- `header.DataTableColumnHeader` तभी आरोही/अवरोही/छिपाएं मेनू दिखाता है जब कॉलम ID `tableSearch` के `sort` ऐरे में हो (या इन-मेमोरी टेबल के किसी भी सॉर्टेबल कॉलम पर)। JSX हेडर वाले कॉलम पर `meta: { label: '...' }` जोड़ें ताकि कॉलम-विज़िबिलिटी मेनू पठनीय नाम दिखाए।
- `id: 'actions'` वाला डिस्प्ले कॉलम क्षैतिज स्क्रॉल करते समय अपने आप इनलाइन एंड पर चिपका रहता है।
- `selectColumn<T>()` पेज-लेवल और प्रति-रो चयन चेकबॉक्स जोड़ता है। चूंकि `useAppTable` डिफ़ॉल्ट `getRowId` के रूप में `row.id` इस्तेमाल करता है, इसलिए पेज बदलने पर भी चयन बना रहता है।

बिल्ट-इन सेल कंपोनेंट्स (सभी `null`, `undefined` या `''` के लिए `—` रेंडर करते हैं):

| सेल                 | क्या रेंडर करता है                                                                   | अतिरिक्त props                                                                  |
| ------------------ | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `cell.TextCell`    | सादी स्ट्रिंग                                                                       | —                                                                              |
| `cell.LtrCell`     | RTL के अंदर बाएं से दाएं टेक्स्ट (कोड, ईमेल, फोन)                                         | —                                                                              |
| `cell.NumberCell`  | ग्रुपिंग के साथ लोकेल अंक (`tabular-nums`)                                             | `options?: Intl.NumberFormatOptions`                                           |
| `cell.MoneyCell`   | `locale` और `currency` के अनुसार फॉर्मेट की गई राशि (`$1,250.00`, `۱٬۲۵۰٬۰۰۰ تومان`) | `unit?: string`, `currency?: string`                                           |
| `cell.DateCell`    | लोकेल तारीख (`Dec 1, 2026`, `۱۰ آذر ۱۴۰۵`)                                        | `withTime?: boolean`                                                           |
| `cell.StatusCell`  | मैप किए गए लेबल और वेरिएंट के साथ `@bonyad/ui/badge`                                  | `labels`, `variants?` (`default` \| `secondary` \| `destructive` \| `outline`) |
| `cell.BooleanCell` | स्क्रीन-रीडर टेक्स्ट के साथ सही/क्रॉस आइकन                                              | `yes?`, `no?`                                                                  |

## लिस्ट पेज रेंडर करें

`useTableSearch(route, schema)` को `useAppTable` में स्प्रेड करें। `useQuery` पर `placeholderData: keepPreviousData` पास करें ताकि अगला पेज या फिल्टर लोड होते समय पिछली रो एक कोने के स्पिनर के साथ दिखती रहें।

<!-- code 5 -->

### टेबल का हर भाग क्या संभालता है

- `useTableSearch`: URL से `pagination` और `sorting` पढ़ता है, `replace: true` से नेविगेट करता है, और जब भी फिल्टर, सॉर्ट या पेज साइज़ बदलता है तो पेज 1 पर रीसेट करता है (या `cursor` साफ करता है)।
- `table.DataTableToolbar`: `tableSearch` के हर फिल्टर के लिए कंट्रोल, कोई फिल्टर सक्रिय होने पर फिल्टर साफ करने का बटन, वैकल्पिक इनलाइन-एंड `actions`, और कॉलम विज़िबिलिटी मेनू (`viewOptions={false}` इसे छिपाता है) रेंडर करता है। फिल्टर साफ करने और कॉलम विकल्पों को बनाए रखते हुए जेनरेट हुए कंट्रोल्स बदलने के लिए रेंडर फंक्शन पास करें:

<!-- code 6 -->

- `table.DataTable`: हर क्वेरी अवस्था को अपने आप संभालता है: `isPending` के दौरान स्केलेटन रो, `ErrorsAdapter.toMessage` से रीट्राई बटन वाली एरर खाली अवस्था, फिल्टर साफ करें बटन वाली फिल्टर्ड खाली अवस्था, अनफिल्टर्ड खाली अवस्था (`emptyTitle` डिफ़ॉल्ट संदेश बदलता है), और `isFetching && !isPending` होने पर स्पिनर के साथ हल्का रीफ्रेशिंग ओवरले।
- `table.DataTableSelectionBar`: केवल तब दिखता है जब `selectColumn()` से रो चुनी जाएं; चयन संख्या और क्लियर बटन दिखाता है और आपके बल्क एक्शन बटनों को `(rows, clear)` पास करता है।

[ऑफसेट लिस्ट रेसिपी](/docs/recipes/offset-list) और [बल्क और रो एक्शन्स रेसिपी](/docs/recipes/bulk-and-row-actions) देखें।

## कर्सर पेजिनेशन

अपेंड-ओनली फीड या बिना कुल रो संख्या वाली बड़ी टेबल के लिए `tableSearch` में `pagination: 'cursor'` सेट करें। URL में `page` के बजाय `cursor` इस्तेमाल होता है:

<!-- code 7 -->

पेज पर, `rowCount` छोड़ दें और API के कर्सर `table.DataTablePagination` को पास करें:

<!-- code 8 -->

जब पिछला पेज पहला पेज हो तो `prev: ''` पास करें (जो URL से `?cursor` हटा देता है), और बटन डिसेबल करने के लिए `null` या `undefined`। [कर्सर लिस्ट रेसिपी](/docs/recipes/cursor-list) देखें।

## रो एक्शन्स और बल्क एक्शन्स

विनाशकारी कार्रवाइयों के लिए `OrderRowActions` और `DataTableSelectionBar` को `@bonyad/ravand/dialog` के `ConfirmButton` के साथ जोड़ें:

<!-- code 9 -->

बल्क एक्शन्स के लिए, म्यूटेशन पूरा होने के बाद `clear()` (`DataTableSelectionBar` के दूसरे आर्ग्युमेंट के रूप में पास किया गया) कॉल करें ताकि रो हटते ही बार बंद हो जाए।

## इन-मेमोरी टेबल और कस्टम सेल्स

डिटेल टैब या डायलॉग के अंदर की छोटी टेबल जिन्हें URL स्टेट या पेजिनेशन नहीं चाहिए, उनके लिए सीधे `useAppTable({ columns, data })` कॉल करें:

<!-- code 10 -->

प्रोजेक्ट-विशेष सेल्स या हेडर रजिस्टर करने के लिए `src/modules/Panel/table.ts` में TanStack Table v9 के `createTableHook` के साथ `ravandTableOptions` को एक्सटेंड करें:

<!-- code 11 -->

ध्यान दें कि `@bonyad/ravand`, TanStack Table v9 को टारगेट करता है, जहाँ टेबल स्टेट `table.getState()` के बजाय `table.state` से पढ़ी जाती है। सभी एक्सपोर्ट्स के लिए [Table API रेफरेंस](/docs/ravand/table) देखें।
