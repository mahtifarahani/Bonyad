# एजेंट्स, MCP सर्वर, CLI और Sketch

Bonyad अपने दस्तावेज, रेसिपियाँ, स्कैफोल्डिंग और लिंट जांच सीधे कोडिंग असिस्टेंट्स तक उसी बिल्ड पाइपलाइन से पहुँचाता है जो रेफरेंस डॉक्स बनाती है। सब कुछ `@bonyad/ui`, `@bonyad/ravand` और `apps/demo` के सोर्स कोड के साथ हमेशा सिंक में रहता है।

## MCP सर्वर जोड़ें

Bonyad दो रीड-ओनली [Model Context Protocol](https://modelcontextprotocol.io) सर्वर देता है। हर सर्वर अपने पैकेज को कवर करता है और इनमें से कोई भी आपके ऐप में इम्पोर्ट नहीं होता:

- **`@bonyad/ui-mcp`**: AI असिस्टेंट को `@bonyad/ui` सिखाता है (अंग्रेजी या फारसी कंपोनेंट खोज, उदाहरण, `locale`/`persian`/`theme` हेल्पर डॉक्स) और उसके काम की जांच करता है (`ui_doctor` / `bonyad-ui doctor`)।
- **`@bonyad/ravand-mcp`**: AI असिस्टेंट को परीक्षित रेसिपियों और TSDoc सिग्नेचर के साथ `@bonyad/ravand` सिखाता है, और `ravand` CLI (`ravand add`, `ravand check`) भी देता है, जो AI के साथ या बिना AI के भी उपयोगी है।

MCP पैकेज सिर्फ इंस्टॉल करने से कुछ नहीं होता जब तक आप इसे अपने असिस्टेंट की MCP कॉन्फ़िग में न जोड़ें। आपका ऐप किसी भी MCP सर्वर के बिना चलता है, और कोई MCP सर्वर कभी `@bonyad/ui` या `@bonyad/ravand` की जगह नहीं लेता।

- **साइट या ऐप** (`@bonyad/ui`): `@bonyad/ui-mcp` कॉन्फ़िगर करें।
- **एडमिन पैनल** (`@bonyad/ui` + `@bonyad/ravand`): `@bonyad/ui-mcp` और `@bonyad/ravand-mcp` **दोनों** कॉन्फ़िगर करें (`@bonyad/ravand-mcp` में UI कंपोनेंट्स नहीं होते)।

Claude Code के लिए:

<!-- code 1 -->

Cursor, Windsurf, Codex, या `.mcp.json` के लिए (दोनों सर्वर):

<!-- code 2 -->

यदि आप इन्हें dev dependencies के रूप में इंस्टॉल करते हैं (`pnpm add -D @bonyad/ui-mcp @bonyad/ravand-mcp`), तो सीधे `bonyad-ui-mcp` और `bonyad-ravand-mcp` बाइनरी चलाएं। Bonyad मोनोरेपो के अंदर `.mcp.json`, `pnpm build` के बाद बिल्ड हुई फाइलें (`packages/ui-mcp/dist/index.js` और `packages/ravand-mcp/dist/index.js`) चलाता है।

### Streamable HTTP ट्रांसपोर्ट

दोनों पैकेज होस्टेड या साझा वातावरण के लिए स्टेटलेस Streamable HTTP सर्वर भी देते हैं:

| पैकेज                  | बाइनरी                   | डिफ़ॉल्ट पोर्ट | एंडपॉइंट और हेल्थ चेक               |
| -------------------- | ------------------------ | ----------- | ------------------------------ |
| `@bonyad/ui-mcp`     | `bonyad-ui-mcp-http`     | `PORT=3939` | `MCP_PATH=/mcp`, `GET /health` |
| `@bonyad/ravand-mcp` | `bonyad-ravand-mcp-http` | `PORT=3940` | `MCP_PATH=/mcp`, `GET /health` |

POST बॉडी 1 MiB तक सीमित है (बड़े पेलोड के लिए 413, अमान्य JSON के लिए 400)। किसी भी HTTP बाइनरी में ऑथेंटिकेशन शामिल नहीं है; इन्हें localhost से बाहर एक्सपोज़ करते समय इनके आगे TLS और ऑथ लगाएं।

## `@bonyad/ui-mcp` टूल्स

| टूल                   | यह क्या करता है                                                                                                                                                                                                                                                      | मुख्य आर्ग्युमेंट्स                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `ui_list_components` | श्रेणी के अनुसार कंपोनेंट्स सूचीबद्ध करता है (मूल shadcn बनाम Bonyad अतिरिक्त) तथा `locale`, `persian` और `theme` हेल्पर्स                                                                                                                                                         | `kind` (`shadcn` \| `addition`), `category`, `includeRules`                         |
| `ui_find_component`  | अंग्रेजी या फारसी विवरण के लिए मिलते-जुलते कंपोनेंट्स और हेल्पर्स खोजता है (नॉर्मलाइज़ेशन, स्टेमिंग और फ़ज़ी मैचिंग सहित)                                                                                                                                                                   | `need` या `needs[]` (1–10), `limit`                                                 |
| `ui_get_component`   | इम्पोर्ट पाथ, एक्सपोर्ट्स, `tv` वेरिएंट्स, `data-slot` भाग, props और उदाहरण लौटाता है; साथ ही `locale`, `persian`, हेल्पर नाम (जैसे `formatMoney`) और `theme` भी हल करता है                                                                                                      | `name` या `names[]` (1–10), `detail` (`compact` \| `examples` \| `full`), `example` |
| `ui_doctor`          | डिपेंडेंसी, स्टाइलशीट, `<html dir>` व `<html lang>`, `DirectionProvider`/`LocaleProvider`/`RavandProvider` तालमेल, सबपाथ इम्पोर्ट्स, Base UI `render` बनाम `asChild`, Tabler आइकन, `tailwind-variants`, लॉजिकल RTL क्लासेस, थीम टोकन और कॉपी की गई shadcn फाइलों की जांच करता है | `appDir` (एब्सोल्यूट पाथ), वैकल्पिक `files[]`                                            |

## `@bonyad/ravand-mcp` टूल्स

| टूल                      | यह क्या करता है                                                                                                                          | मुख्य आर्ग्युमेंट्स                                                                                                                                                                                         |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ravand_find`           | अगले टूल के संकेतों के साथ अंग्रेजी या फारसी में रेसिपियों, एक्सपोर्ट्स, फॉर्म बाइंडिंग्स और राउट `staticData` में रैंक की गई खोज                               | `query`, `limit` (डिफ़ॉल्ट `8`)                                                                                                                                                                       |
| `ravand_list_recipes`   | फाइल संख्या सहित सभी काम करती डेमो रेसिपियाँ सूचीबद्ध करता है                                                                                  | `includeRules`                                                                                                                                                                                      |
| `ravand_get_recipe`     | किसी रेसिपी (`setup`, `offset-list`, `bulk-and-row-actions`, `cursor-list`, `form`, `tabs`, `denied`) की असली डेमो फाइलें और नोट्स लौटाता है | `slug`, वैकल्पिक `files[]` पाथ सबस्ट्रिंग फिल्टर                                                                                                                                                          |
| `ravand_get_page_ideas` | असली एडमिन पैनलों से लेआउट विचार लौटाता है (डैशबोर्ड, रिपोर्ट, लिस्ट, डिटेल, वर्क क्यू, बोर्ड, सेटिंग्स, फोन): विकल्प, टेम्पलेट्स नहीं                        | `page` (शुरुआती सवालों और पेज प्रकारों के लिए इसे छोड़ दें)                                                                                                                                                    |
| `ravand_get_api`        | एक्सपोर्ट्स के लिए TSDoc सिग्नेचर व उदाहरण, कॉम्पैक्ट मॉड्यूल इंडेक्स (`table`, `form`, …), `fields` / `field.<Name>`, या `staticData` लौटाता है      | `name` या `names[]` (1–10), `includeTypes`                                                                                                                                                          |
| `ravand_scaffold`       | डिस्क पर लिखे बिना फीचर मॉड्यूल फाइलें और आगे के इंटीग्रेशन नोट्स जेनरेट करता है                                                                      | `feature`, `kinds[]` (`list`, `form`, `dialog`, `tabs`), `title`, `itemTitle`, `layout`, `client`, `locale` (कोई भी BCP 47 टैग, जैसे `fa-IR`, `en-US`, `de-DE`, `ar-EG`), `routing` (`file` \| `code`) |
| `ravand_check`          | किसी ऐप या `src/` के चुने हुए पाथ पर Ravand के संरचना नियम चलाता है                                                                           | `appDir` (एब्सोल्यूट पाथ), वैकल्पिक `files[]`                                                                                                                                                            |

दोनों सर्वर्स के हर टूल रीड-ओनली (`readOnlyHint: true`) हैं, और दोनों में बिल्ट-इन `instructions` हैं ताकि एजेंट्स को पता रहे कि कौन-सा टूल कब कॉल करना है।

## `ravand` CLI

`@bonyad/ravand-mcp` लोगों और CI पाइपलाइनों के लिए `ravand` CLI भी देता है, जो ठीक उसी स्कैफोल्ड और चेकर कोड पर चलता है जिस पर MCP टूल्स चलते हैं:

<!-- code 3 -->

### `ravand add` विकल्प

`ravand add <list|form|dialog|tabs>... <Feature>` डिफ़ॉल्ट रूप से `src/` के अंदर लिखता है, `--force` दिए बिना मौजूदा फाइलों को ओवरराइट नहीं करता, और बचे हुए इंटीग्रेशन स्टेप्स प्रिंट करता है (अनुमतियाँ रजिस्टर करना, प्लेसहोल्डर टाइप्स बदलना और `api.ts` अनुकूलित करना):

| फ्लैग                      | डिफ़ॉल्ट                                                               | उद्देश्य                                                                                                                                            |
| ------------------------ | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--title <text>`         | फीचर का नाम                                                          | लिस्ट, मेनू और सेक्शन शीर्षक                                                                                                                           |
| `--item-title <text>`    | एकवचन फीचर नाम                                                       | क्रिएट/एडिट/डिटेल व्यू के लिए एकवचन एंटिटी शीर्षक                                                                                                       |
| `--layout <id>`          | `(app)`                                                              | सुरक्षित लेआउट राउट फोल्डर या पेरेंट राउट ID                                                                                                            |
| `--client <import>`      | `@/modules/API/client`                                               | `request` और `toSearchParams` एक्सपोर्ट करने वाला HTTP क्लाइंट मॉड्यूल                                                                                  |
| `--locale <bcp47>`       | `en-US` (या यदि `--title`/`--item-title` में फारसी अक्षर हों तो `fa-IR`) | BCP 47 लोकेल (`fa-IR`, `en-US`, `de-DE`, `ar-EG`; `fa`/`en` छोटे रूप भी चलते हैं)। `fa*` फारसी लेबल लिखता है; बाकी हर लोकेल अनुवाद के लिए अंग्रेजी लेबल लिखता है |
| `--routing <file\|code>` | `file`                                                               | `src/routes/` के अंदर फाइल राउट्स, या कोड-आधारित राउटिंग के लिए `routes.snippet.tsx`                                                                  |
| `--dir <path>`           | `src`                                                                | लक्ष्य सोर्स डायरेक्टरी                                                                                                                               |
| `--dry-run`              | `false`                                                              | लिखे बिना जेनरेट हुई फाइलें प्रिंट करें                                                                                                                    |
| `--force`                | `false`                                                              | मौजूदा फाइलों को ओवरराइट करें                                                                                                                        |

`tabs` के साथ `--routing code` इस्तेमाल करते समय `createRouter` में `trailingSlash: 'preserve'` सेट करें ताकि इंडेक्स-टैब लिंक्स साफ तौर पर टाइप-चेक हों।

### `ravand check` नियम

`ravand check [dir]` `mocks/`, `test/`, टेस्ट/स्टोरी फाइलों और `*.gen.ts` को छोड़कर कड़े आर्किटेक्चरल नियम लागू करता है:

| नियम              | क्या लागू करता है                                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `package-subpath` | केवल `@bonyad/ravand/{app,router,table,form,layouts,dialog}` और `@bonyad/ui/<name>` इम्पोर्ट करता है                          |
| `module-import`   | क्रॉस-मॉड्यूल, साझा (`@/components`, `@/hooks`, `@/utils`) और राउट-टू-मॉड्यूल इम्पोर्ट्स `@/...` इस्तेमाल करते हैं; मॉड्यूल के भीतर रिलेटिव |
| `module-folder`   | `modules/` के अंदर हर फीचर और नेस्टेड सब-मॉड्यूल PascalCase फोल्डर होता है (`modules/<Feature>/modules/<Sub>/`)                    |
| `route-file`      | राउट फाइलें केवल `Route` एक्सपोर्ट करती हैं (कोई हुक, कंपोनेंट या हेल्पर फंक्शन नहीं)                                                     |
| `page-name`       | मुख्य पेज `modules/<Feature>/Page.tsx` (`<Feature>Page`) होता है; चाइल्ड पेज `modules/<Feature>/modules/<Sub>/Page.tsx` में रहते हैं |
| `component-file`  | हर कंपोनेंट `components/<Name>/<Name>.tsx` में `index.ts` बैरल एक्सपोर्ट के साथ रहता है (कॉपी किए `components/ui` के बाहर)           |
| `http-client`     | केवल `modules/<Feature>/api.ts` (या सब-मॉड्यूल `api.ts`) और `modules/API/` ही HTTP क्लाइंट या `fetch` कॉल करते हैं                |
| `icons`           | कोई `lucide-react` इम्पोर्ट नहीं (`@tabler/icons-react` इस्तेमाल करें)                                                           |
| `class-utils`     | कॉपी किए `components/ui` के बाहर कोई `cva`, `clsx`, `tailwind-merge` या `@/lib/utils` नहीं                                  |
| `escape-reason`   | जानबूझकर किए गए अपवादों में कारण लिखा होना ज़रूरी है                                                                             |

किसी जानबूझकर किए गए अपवाद को दर्ज करने के लिए उसके ऊपर की पंक्ति (या उसी पंक्ति) पर कमेंट जोड़ें:

<!-- code 4 -->

`ravand check` उस पंक्ति को शांत कर देता है और कुल एस्केप संख्या रिपोर्ट करता है ताकि टीमें समय-समय पर अपवादों की समीक्षा कर सकें।

## पैकेज के अंदर शिप होने वाली फाइलें

MCP के बिना भी, ऐप के अंदर काम करने वाले एजेंट `node_modules` में बंडल किए गए दस्तावेज पढ़ सकते हैं:

- **`AGENTS.md`**: `node_modules/@bonyad/ui/AGENTS.md` और `node_modules/@bonyad/ravand/AGENTS.md` पर संक्षिप्त निर्देश ब्लॉक, जिन्हें आप अपने प्रोजेक्ट के `AGENTS.md` में कॉपी या संदर्भित कर सकते हैं।
- **पैकेज `llms.txt` और Markdown डॉक्स**: `@bonyad/ui/llms.txt`, `@bonyad/ui/llms-full.txt`, `@bonyad/ui/docs/*`, और `@bonyad/ravand` पर इसके समान एक्सपोर्ट्स (`dist/llms.txt`, `dist/docs/fields.md`, `dist/docs/staticData.md`, `dist/docs/recipes/*.md`)।
- **स्किल्स**: `packages/ui/skills/` (`ui-setup`, `ui-components`, `ui-theme`) और `packages/ravand/skills/` (`ravand-setup`, `ravand-routes`, `ravand-list-page`, `ravand-form`, `ravand-dialogs`, `ravand-hotkeys`) में TanStack Intent स्किल परिभाषाएं।

## Sketch

Sketch (`apps/sketch`) एडमिन पैनल स्क्रीन के लिए एक चैट-आधारित प्रोटोटाइपिंग टूल है जो Bonyad रिपॉजिटरी में शामिल है। प्रोडक्ट मैनेजर या डिज़ाइनर फारसी में स्क्रीन का विवरण लिखता है; एजेंट मॉक डेटा के साथ एक असली इंटरैक्टिव प्रोटोटाइप बनाता है और चैट के बगल में लाइव प्रीव्यू दिखाता है। स्टेकहोल्डर्स रेंडर हुए एलिमेंट्स पर क्लिक करके टिप्पणी लिख सकते हैं, टेक्स्ट वहीं एडिट कर सकते हैं, पुराने वर्ज़न देख सकते हैं और स्वीकृति दे सकते हैं, जिससे तय स्पेसिफिकेशन का एक सरल `summary.md` बन जाता है।

**श्रेय**: Sketch, Vigen और Mahdi के Sketch ([47vigen.com](https://47vigen.com)) पर आधारित है, जिसे श्रेय के साथ MIT लाइसेंस के तहत जारी किया गया है (`apps/sketch/LICENSE` और `apps/sketch/NOTICE` देखें, जिनमें `vercel-labs/fx0`, `dyad`, `react-grab`, `shadcn` और `motion-primitives` से अनुकूलित अपस्ट्रीम कंपोनेंट्स का भी विवरण है)।

### Sketch, Bonyad का उपयोग कैसे करता है

- **असली Ravand पैनल**: प्रीव्यू फ्रेम (`apps/sketch/preview/mini-panel.tsx`) `RavandProvider`, `guard()` और `MainLayout` के साथ एक TanStack Router ऐप चलाता है। हर चैट `apps/sketch/demos/<chat>/` में `example.tsx` और `files/` (`routes.tsx`, `modules/<Feature>/...`, `mock-api.ts`) के साथ एक डेमो लिखती है।
- **MCP-सक्षम एजेंट**: हर सेशन `bonyad-ui` और `bonyad-ravand` दोनों MCP सर्वर्स से जुड़ता है और `apps/demo/src`, `packages/ui/src`, `packages/ravand/src` व `docs/` की जांच कर सकता है।
- **हर बदलाव पर स्वचालित जांच**: Sketch जेनरेट हुई फाइलों (`apps/sketch/server/lint/`) को सबपाथ इम्पोर्ट्स, मान्य Tabler आइकन, थीम टोकन, लॉजिकल RTL क्लासेस, फारसी कॉपी और `ravand check` नियमों के लिए लिंट करता है, और हेडलेस Chromium में लाइव प्रीव्यू सत्यापित करता है।

### Sketch को लोकल चलाएं

Bonyad रिपॉजिटरी रूट से:

<!-- code 5 -->

`apps/sketch/.env.local` में `AGENT_BASE_URL`, `AGENT_API_KEY` और `AGENT_MODEL` (कोई भी Anthropic-संगत एंडपॉइंट) सेट करें। वैकल्पिक सेटिंग्स में `AGENT_EFFORT` (`low`, `medium`, `high`, `xhigh`, `max`) और `FIGMA_TOKEN` शामिल हैं। फिर ऐप शुरू करें:

<!-- code 6 -->

चैट शेल और API `http://localhost:6010` पर और लाइव प्रीव्यू सर्वर `http://localhost:6011` पर चलता है। चैट्स, स्नैपशॉट्स और एजेंट स्टेट `apps/sketch/.sketch/` में सहेजे जाते हैं।

Docker में Sketch (Chromium और बिल्ड किए हुए MCP सर्वर्स सहित) पोर्ट `4222` (प्रीव्यू `4223` पर) पर चलाने के लिए:

<!-- code 7 -->

## संबंधित गाइड्स

- [अपनी पहली स्क्रीन बनाएं](/docs/start) में नया UI ऐप शुरू करें।
- [एडमिन पैनल बनाएं](/docs/panel) में Ravand राउटिंग, ऑथ और लेआउट्स जोड़ें।
- [कई टीमों में Bonyad लागू करें](/docs/adoption) में चरणबद्ध रोलआउट योजना का पालन करें।
