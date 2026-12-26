import type { UiStrings } from '@bonyad/ui/lib/ui-strings'

import type { LandingCopy } from '../types'

const hiUiStrings: UiStrings = {
  Close: 'बंद करें',
  'Command Palette': 'कमांड पैलेट',
  'Displays the mobile sidebar.': 'मोबाइल साइडबार दिखाता है।',
  'Go to next page': 'अगले पेज पर जाएं',
  'Go to previous page': 'पिछले पेज पर जाएं',
  Loading: 'लोड हो रहा है',
  More: 'अधिक',
  'More pages': 'और पेज',
  Next: 'अगला',
  'Next slide': 'अगली स्लाइड',
  Previous: 'पिछला',
  'Previous slide': 'पिछली स्लाइड',
  'Search for a command to run...': 'चलाने के लिए कमांड खोजें...',
  Sidebar: 'साइडबार',
  'Toggle Sidebar': 'साइडबार खोलें या बंद करें',
  'Bottom navigation': 'नीचे का नेविगेशन',
  'Choose file': 'फाइल चुनें',
  'Choose the month': 'महीना चुनें',
  'Choose the year': 'वर्ष चुनें',
  Clear: 'साफ करें',
  Decrease: 'घटाएं',
  'Drop a file here': 'फाइल यहाँ छोड़ें',
  'Go to next month': 'अगले महीने जाएं',
  'Go to previous month': 'पिछले महीने जाएं',
  Increase: 'बढ़ाएं',
  'Or choose one with the button below': 'या नीचे दिए बटन से चुनें',
  'Pick a date': 'तारीख चुनें',
  'Pick a date range': 'तारीख की अवधि चुनें',
  Remove: 'हटाएं',
  Options: 'विकल्प',
  'Search options': 'विकल्प खोजें',
  Selected: 'चयनित',
  'Show options': 'विकल्प दिखाएं',
  'Show password': 'पासवर्ड दिखाएं',
  Today: 'आज',
}

const hi: LandingCopy = {
  meta: {
    title: 'Bonyad · किसी भी भाषा, RTL या LTR के लिए React एडमिन पैनल',
    description:
      'किसी भी भाषा में RTL या LTR React एडमिन पैनल बनाएं, जहाँ भाषा और दिशा अलग-अलग सेट होती हैं। साझा डिजाइन सिस्टम, TanStack राउटिंग, अनुमतियाँ, टेबल, फॉर्म और स्वचालित जांच।',
    sketchTitle: 'Sketch · चैट से एडमिन पैनल का प्रोटोटाइप बनाएं',
    sketchDescription:
      'Sketch, Bonyad पर बना एक चैट-आधारित प्रोटोटाइपिंग टूल है। सरल भाषा में पेज बताएं; एजेंट चैट के पास ही मॉक डेटा के साथ असली Ravand पैनल तैयार करता है।',
  },
  brand: 'Bonyad',
  uiStrings: hiUiStrings,
  nav: {
    mainLabel: 'मुख्य नेविगेशन',
    showcase: 'लाइव डेमो',
    workflow: 'पैनल सुविधाएं',
    agents: 'AI एजेंट',
    packages: 'पैकेज',
    sketch: 'Sketch',
    docs: 'दस्तावेज',
    quickstart: 'इंस्टॉल',
    github: 'GitHub',
    getStarted: 'शुरू करें',
    languageLabel: 'भाषा बदलें',
    lightMode: 'लाइट मोड में बदलें',
    darkMode: 'डार्क मोड में बदलें',
  },
  common: {
    copied: 'कॉपी हो गया',
    copyManual: 'कृपया मैन्युअल रूप से कॉपी करें',
    pauseAnimation: 'एनीमेशन रोकें',
    playAnimation: 'एनीमेशन चलाएं',
    pauseWaves: 'तरंगें रोकें',
    resumeWaves: 'तरंगें चलाएं',
  },
  hero: {
    badge: 'React के लिए ओपन सोर्स',
    titleMain: 'हर एडमिन पैनल के लिए',
    titleAccent: 'एक मजबूत आधार।',
    subtitle:
      'राउटिंग, अनुमतियाँ, फॉर्म और टेबल शुरुआत से तैयार मिलते हैं। किसी भी भाषा में RTL या LTR काम करता है, जहाँ भाषा और दिशा अलग से तय होती हैं। अंग्रेजी और फारसी टेक्स्ट बिल्ट-इन हैं, साथ ही टीम और AI एजेंटों के लिए स्वचालित जांच।',
    demoCta: 'डेमो पैनल खोलें',
    secondaryCta: 'AI नियम देखें',
    preview: 'लाइव प्रीव्यू',
    example: 'उदाहरण',
    code: 'कोड',
    order: 'ऑर्डर फॉर्म',
    design: 'डिजाइन सिस्टम',
    mcp: 'AI नियम',
    copyCode: 'कोड कॉपी करें',
    stats: {
      components: 'UI कंपोनेंट्स',
      fields: 'TanStack Form फील्ड्स',
      recipes: 'तैयार पैनल उदाहरण',
      servers: 'MCP सर्वर',
    },
    playgroundControls: {
      language: 'प्रीव्यू की भाषा',
      direction: 'प्रीव्यू की दिशा',
    },
  },
  playground: {
    orderForm: {
      title: 'नया ऑर्डर',
      saved: 'सहेजा गया',
      draft: 'ड्राफ्ट',
      customerLabel: 'ग्राहक',
      customerDefault: 'सारा मोहम्मदी',
      totalLabel: 'कुल राशि',
      deliveryLabel: 'डिलीवरी तारीख',
      expressLabel: 'एक्सप्रेस शिपिंग',
      submit: 'ऑर्डर बनाएं',
    },
    design: {
      title: 'पूरे पैनल में एक ही बटन',
      add: 'जोड़ें',
      remove: 'घटाएं',
      qty: 'मात्रा',
      size: 'आकार',
    },
    mcp: {
      title: 'एजेंट कोड जांच का उदाहरण',
      uiNote:
        'एजेंट ने लोकल बटन इम्पोर्ट किया। UI जांच उसे वापस साझा डिजाइन सिस्टम पर भेजती है।',
      ravandNote:
        'एजेंट ने लिस्ट पेज में API कॉल लिखी। Ravand उसे चिह्नित करता है और सही स्थान दिखाता है।',
      connect: 'अपना एजेंट जोड़ें',
    },
  },
  agents: {
    kicker: 'AI एजेंट और CLI',
    title: 'आपकी टीम और AI एजेंट एक ही नियम मानते हैं',
    p1: 'आपकी टीम ने Orders बनाया। अब एजेंट को Customers बनाना है। MCP के जरिए वह वही कंपोनेंट्स ढूँढ़ता है, उनके props पढ़ता है और डेमो पैनल के असली उदाहरणों का पालन करता है।',
    p2BeforeRavand:
      '@bonyad/ravand-mcp की एक CLI कमांड किसी भी मॉड्यूल के लिए 18 फाइलें बनाती है। मर्ज से पहले ',
    p2Between: ' गलत जगह रखी फाइलों और API कॉल्स की जांच करता है, और ',
    p2AfterUi: ' साझा कंपोनेंट्स की लोकल कॉपी पकड़ता है।',
    mcpPointer:
      'पैनल के लिए अपने AI असिस्टेंट की MCP कॉन्फ़िग में @bonyad/ui-mcp और @bonyad/ravand-mcp दोनों जोड़ें। आपका ऐप इनके बिना भी चलता है।',
    connect: 'अपना एजेंट जोड़ें',
    prototype: 'Sketch से प्रोटोटाइप बनाएं',
    moduleStructure: 'मॉड्यूल संरचना',
    copyScaffold: 'कमांड कॉपी करें',
    footnote:
      'जेनरेट किए गए मॉड्यूल की चुनिंदा फाइलें। CLI चलाने के लिए @bonyad/ravand-mcp को dev dependency के रूप में इंस्टॉल करें।',
  },
  workflow: {
    title: 'वे हिस्से जो हर पैनल को चाहिए',
    subtitle:
      'Ravand, TanStack Router, Query, Table और Form को जोड़ता है। आप जानी-पहचानी APIs के साथ काम करते हैं और हर नए पेज पर बार-बार वायरिंग से बचते हैं।',
    viewImplementation: 'कोड उदाहरण देखें',
    steps: [
      {
        num: '01',
        title: 'ठीक वही दृश्य लिंक से साझा करें',
        description:
          'फिल्टर, खोज, क्रम और पेज नंबर URL में रहते हैं। ऑर्डर फिल्टर करें और देखें कि लिंक कैसे बदलता है।',
        tag: '@bonyad/ravand/table',
      },
      {
        num: '02',
        title: 'फॉर्मेटिंग को API से बाहर रखें',
        description:
          'इनपुट लोकेल के अनुसार चलते हैं: fa-IR में जलाली तारीख और फारसी अंक, बाकी जगह ग्रेगोरियन तारीख और स्थानीय विभाजक। API को हमेशा संख्या और ISO तारीख मिलती है।',
        tag: '@bonyad/ui',
      },
      {
        num: '03',
        title: 'वही फॉर्म डायलॉग में भी चलाएं',
        description:
          'पूरे पेज और त्वरित संपादन दोनों के लिए एक ही फॉर्म इस्तेमाल करें। सत्यापन नियम एक बार बदलें और दोनों जगह लागू हो जाए।',
        tag: '@bonyad/ravand/form',
      },
      {
        num: '04',
        title: 'राउट पर ही पहुंच तय करें',
        description:
          'अनुमति एक बार लिखें। साइडबार प्रतिबंधित पेज छिपाता है और राउट गार्ड सीधे लिंक रोकता है। भूमिका बदलकर देखें।',
        tag: '@bonyad/ravand/router',
      },
    ],
    orders: {
      searchLabel: 'ऑर्डर खोजें',
      searchPlaceholder: 'ऑर्डर खोजें…',
      statuses: {
        all: 'सभी',
        paid: 'भुगतान हुआ',
        pending: 'लंबित',
        cancelled: 'रद्द',
      },
      columns: {
        id: 'ID',
        customer: 'ग्राहक',
        total: 'राशि',
        status: 'स्थिति',
      },
      customers: [
        'ParsTech Systems',
        'Negarestan Digital',
        'Ava Commerce',
        'Raha Studio',
      ],
      empty: 'कोई मिलता ऑर्डर नहीं मिला',
    },
    inputs: {
      title: 'भाषा के अनुकूल इनपुट',
      subtitle: 'तारीख और राशि सीधे API के लिए तैयार',
      dateLabel: 'डिलीवरी तारीख',
      amountLabel: 'चालान राशि',
    },
    sharedForm: {
      title: 'ऑर्डर संपादित करें',
      subtitle: 'इस फॉर्म को डायलॉग में खोलें।',
      quickEdit: 'त्वरित संपादन',
      dialogTitle: 'ऑर्डर का त्वरित संपादन',
      dialogDescription: 'सहेजने पर पेज का ऑर्डर भी अपडेट हो जाएगा।',
      orderTitleLabel: 'ऑर्डर शीर्षक',
      orderTitleDefault: 'वार्षिक टीम प्लान',
      amountLabel: 'राशि',
      saved: 'सहेजा गया',
      saveChanges: 'बदलाव सहेजें',
    },
    permissions: {
      userRole: 'उपयोगकर्ता भूमिका',
      viewer: 'दर्शक',
      admin: 'एडमिन',
      menu: 'मेनू',
      orders: 'ऑर्डर',
      customers: 'ग्राहक',
      reports: 'रिपोर्ट्स',
      available: 'रिपोर्ट्स पेज उपलब्ध है',
      denied: 'रिपोर्ट्स तक पहुंच अस्वीकृत है',
    },
  },
  stack: {
    title: 'मुझे कौन-से पैकेज चाहिए?',
    subtitle:
      'दो पैकेज आपके ऐप में जुड़ते हैं, और दो आपके AI असिस्टेंट व CLI के उपकरण हैं। एडमिन पैनल बनाने के लिए @bonyad/ravand, @bonyad/ui को पूरा करता है।',
    rolloutLink: 'कई टीमों में Bonyad लागू करें',
    versionNote: 'चारों पैकेज एक ही वर्ज़न नंबर साझा करते हैं; सभी को एक ही वर्ज़न पर रखें।',
    chooserLabel: 'चुनें कि आप क्या बना रहे हैं',
    paths: {
      app: {
        label: 'साइट या ऐप',
        summary:
          'कंपोनेंट्स और थीम के लिए @bonyad/ui लें, और यदि आप AI असिस्टेंट के साथ कोड करते हैं तो @bonyad/ui-mcp भी जोड़ें।',
        appNote: 'किसी भी React 19 और Tailwind CSS v4 ऐप के लिए रनटाइम पैकेज।',
        mcpNote:
          'अपने असिस्टेंट की MCP कॉन्फ़िग में @bonyad/ui-mcp जोड़ें ताकि वह कंपोनेंट्स को पहचाने और ui_doctor चला सके।',
      },
      panel: {
        label: 'एडमिन पैनल',
        summary:
          '@bonyad/ui के साथ @bonyad/ravand जोड़ें, और अपने AI असिस्टेंट के लिए दोनों MCP सर्वर सेट करें।',
        appNote: '@bonyad/ravand को @bonyad/ui और उसके TanStack पीयर पैकेज चाहिए।',
        cliLabel:
          'ravand CLI (ravand add, ravand check) के लिए वैकल्पिक dev dependency:',
        mcpNote:
          'पैनल में ui और ravand दोनों इस्तेमाल होते हैं, इसलिए असिस्टेंट को दोनों सर्वर चाहिए। @bonyad/ravand-mcp में UI कंपोनेंट्स नहीं होते।',
      },
    },
    groups: {
      inApp: 'आपके ऐप में',
      forAssistant: 'आपके AI असिस्टेंट के लिए',
      claudeCode: 'Claude Code',
      otherAssistants: 'अन्य असिस्टेंट (Cursor, Codex, .mcp.json)',
      mcpDisclaimer:
        'MCP पैकेज केवल इंस्टॉल करने से कुछ नहीं होता जब तक उसे असिस्टेंट की MCP कॉन्फ़िग में न जोड़ा जाए। आपका ऐप इनके बिना भी चलता है — यदि आप AI असिस्टेंट से कोड करते हैं तो इन्हें भी जोड़ें।',
    },
    pairsTitle: 'चारों पैकेज आपस में कैसे जुड़ते हैं',
    pairs: {
      ui: 'कंपोनेंट्स और थीम',
      panel: 'एडमिन पैनल लेयर',
    },
    whenLabel: 'कब',
    goesWithLabel: 'किसके साथ',
    copyAppCommand: 'ऐप इंस्टॉल कमांड कॉपी करें',
    copyCliCommand: 'CLI इंस्टॉल कमांड कॉपी करें',
    copyClaudeCommand: 'Claude Code कमांड कॉपी करें',
    copyMcpJson: 'mcpServers JSON कॉपी करें',
    packages: {
      '@bonyad/ui': {
        role: 'ऐप पैकेज',
        what: 'Base UI पर shadcn/ui कंपोनेंट्स, थीम टोकन और किसी भी भाषा (RTL या LTR) के लिए लोकेल-आधारित इनपुट।',
        when: 'हमेशा — यहीं से शुरू करें।',
        goesWith: 'AI असिस्टेंट उपयोग करते हैं तो @bonyad/ui-mcp साथ जोड़ें।',
      },
      '@bonyad/ui-mcp': {
        role: 'AI असिस्टेंट · MCP',
        what: 'आपके AI असिस्टेंट को @bonyad/ui के कंपोनेंट्स, props और उदाहरण सिखाता है और ui_doctor जांच चलाता है।',
        when: 'जब आप AI असिस्टेंट से कोड लिखते हैं (ऐप में इम्पोर्ट नहीं होता)।',
        goesWith: '@bonyad/ui के साथ; पैनल के लिए @bonyad/ravand-mcp भी जोड़ें।',
      },
      '@bonyad/ravand': {
        role: 'ऐप पैकेज',
        what: 'एडमिन पैनल के लिए @bonyad/ui को पूरा करता है: TanStack पर राउट्स, URL टेबल, फॉर्म, लेआउट और डायलॉग।',
        when: 'जब आप एडमिन पैनल बना रहे हों।',
        goesWith: '@bonyad/ui आवश्यक है।',
      },
      '@bonyad/ravand-mcp': {
        role: 'MCP और CLI',
        what: 'परीक्षित रेसिपियों के साथ असिस्टेंट को @bonyad/ravand सिखाता है और ravand CLI (ravand add, ravand check) देता है।',
        when: '@bonyad/ravand के साथ — AI के लिए MCP, या बिना AI के CLI हेतु dev dependency।',
        goesWith: '@bonyad/ravand और @bonyad/ui-mcp के साथ।',
      },
    },
  },
  sketch: {
    kicker: 'Sketch',
    title: 'चैट से एडमिन पैनल का प्रोटोटाइप बनाएं',
    subtitle:
      'सरल भाषा में स्क्रीन बताएं, लाइव असली Ravand पैनल बनते देखें, किसी भी तत्व पर क्लिक करके टिप्पणी लिखें और अपनी AI कुंजी से लोकल चलाएं।',
    seeSketch: 'Sketch देखें',
    runLocally: 'लोकल चलाएं',
    terminalTitle: 'अपने कंप्यूटर पर Sketch चलाएं',
    copyLabel: 'Sketch चलाने की कमांड कॉपी करें',
    steps: [
      'रिपॉजिटरी क्लोन करें और वर्कस्पेस पैकेज बिल्ड करें।',
      'env फाइल कॉपी करें और apps/sketch/.env.local में अपनी API कुंजी डालें।',
      'pnpm --filter @bonyad/sketch dev से Sketch शुरू करें।',
      'ब्राउज़र में http://localhost:6010 खोलें।',
    ],
  },
  sketchPage: {
    badge: 'Sketch',
    titleMain: 'स्क्रीन बताएं।',
    titleAccent: 'चलता हुआ पैनल पाएं।',
    subtitle:
      'Sketch, Bonyad पर बना एक चैट-आधारित प्रोटोटाइपिंग टूल है। सरल भाषा में पेज का विवरण लिखें; एजेंट मॉक डेटा के साथ असली Ravand पैनल बनाता है और चैट के पास ही लाइव प्रीव्यू दिखता है।',
    open: 'Sketch खोलें',
    runLocally: 'Sketch चलाएं',
    guide: 'गाइड पढ़ें',
    stepsTitle: 'एक वाक्य से स्वीकृत स्क्रीन तक',
    steps: [
      {
        title: 'विवरण लिखें',
        body: 'बताएं कि पेज को क्या करना है; Swagger फाइल, शीट या स्क्रीनशॉट भी जोड़ें।',
      },
      {
        title: 'निर्माण',
        body: 'एजेंट MCP से Bonyad के उदाहरण और कंपोनेंट्स पढ़कर असली Ravand मॉड्यूल लिखता है।',
      },
      {
        title: 'सुधार',
        body: 'किसी भी तत्व पर क्लिक करें, टिप्पणी लिखें, टेक्स्ट वहीं बदलें और पुराने वर्ज़न पर लौटें।',
      },
      {
        title: 'स्वीकृति',
        body: 'स्वीकृति पर टीम के लिए तय हुई बातों का स्पष्ट सारांश तैयार होता है।',
      },
    ],
    featuresTitle: 'आपके पैनल की उसी नींव पर निर्मित',
    features: [
      {
        title: 'असली Ravand पैनल',
        body: 'हर डेमो मेनू, अनुमतियों, लिस्ट और फॉर्म वाला TanStack Router ऐप है — वही कोड जो आपकी टीम शिप करती है।',
      },
      {
        title: 'हर बदलाव पर जांच',
        body: 'प्रीव्यू अपडेट होने से पहले इम्पोर्ट्स, आइकन, थीम टोकन, लॉजिकल क्लासेस, लोकेल सेटअप और ravand check चलते हैं।',
      },
      {
        title: 'आपकी अपनी AI कुंजी',
        body: 'कोई भी Anthropic-संगत एंडपॉइंट जोड़ें। कुंजी आपके ब्राउज़र में रहती है; सर्वर उसे कभी सेव नहीं करता।',
      },
      {
        title: 'लाइट, डार्क और मोबाइल',
        body: 'प्रीव्यू में असली Bonyad पैनल जैसा कमांड पैलेट, थीम टॉगल और मोबाइल बॉटम बार मिलता है।',
      },
    ],
    runTitle: 'खुद चलाकर देखें',
    runSubtitle:
      'Sketch के लिए Node और Chromium चाहिए। रिपॉजिटरी क्लोन करें, .env.local या ऐप में एंडपॉइंट सेट करें और शुरू करें।',
    credit: 'Vigen और Mahdi के Sketch (47vigen.com) पर आधारित',
    demo: {
      caption:
        'Sketch का एनिमेटेड प्रदर्शन: प्रॉम्प्ट में ऑर्डर लिस्ट माँगी जाती है, एजेंट साइडबार, टूलबार और टेबल वाला लाइव Ravand पैनल बनाता है, बटन पर टिप्पणी के बाद एजेंट उसे प्राइमरी और नया ऑर्डर बनाता है और स्क्रीन स्वीकृत होती है।',
      appName: 'Sketch',
      threadTitle: 'ऑर्डर पैनल',
      route: '/orders',
      stages: ['प्रॉम्प्ट', 'निर्माण', 'टिप्पणी', 'स्वीकृत'],
      prompt: 'खोज, स्थिति फिल्टर और नया बटन वाली ऑर्डर सूची बनाएं',
      composerPlaceholder: 'पेज बताएं या बदलाव पूछें…',
      waitingTitle: 'लाइव प्रीव्यू',
      waitingBody: 'आपका Ravand पैनल यहाँ दिखेगा',
      buildSteps: ['Bonyad रेसिपियाँ पढ़ना', 'Orders मॉड्यूल लिखना', 'प्रीव्यू जांचना'],
      buildDone: 'ऑर्डर पैनल तैयार है।',
      selectHint: 'टिप्पणी के लिए किसी तत्व पर क्लिक करें',
      selectActive: '1 तत्व चयनित',
      pinChip: '#1 · बनाएँ बटन',
      comment: 'इस बटन को प्राइमरी करें और नाम नया ऑर्डर रखें',
      fixStep: 'टूलबार बटन अपडेट हो रहा है',
      fixDone: 'बटन की शैली और नाम अपडेट हो गए।',
      approved: 'स्वीकृत',
      approvedNote: 'टीम के लिए सारांश सहेजा गया',
      panel: {
        brand: 'Bonyad',
        nav: ['डैशबोर्ड', 'ऑर्डर', 'ग्राहक'],
        heading: 'ऑर्डर',
        search: 'ऑर्डर खोजें…',
        filter: 'स्थिति: सभी',
        ctaBefore: 'बनाएं',
        ctaAfter: 'नया ऑर्डर',
        columns: ['ऑर्डर', 'ग्राहक', 'स्थिति'],
        rows: [
          {
            id: '#1042',
            customer: 'सारा रहीमी',
            status: 'भुगतान हुआ',
            variant: 'default',
          },
          {
            id: '#1041',
            customer: 'अली मोरादी',
            status: 'लंबित',
            variant: 'secondary',
          },
          {
            id: '#1040',
            customer: 'नेदा करीमी',
            status: 'रद्द',
            variant: 'destructive',
          },
        ],
      },
    },
  },
  cta: {
    title: 'अपना पहला पैनल बनाएं',
    subtitle:
      '@bonyad/ui और @bonyad/ravand को उनके पीयर पैकेज के साथ इंस्टॉल करें, फिर गाइड की मदद से राउट्स और ऑर्डर फॉर्म जोड़ें।',
    primary: 'गाइड पढ़ें',
    secondary: 'npm पर देखें',
    cardTitle: 'पैनल पैकेज इंस्टॉल करें',
    packageManager: 'पैकेज मैनेजर',
    copyInstall: 'इंस्टॉल कमांड कॉपी करें',
    mcpHint:
      'AI असिस्टेंट से कोड करते हैं? उसकी MCP कॉन्फ़िग में @bonyad/ui-mcp और @bonyad/ravand-mcp भी जोड़ें।',
    mcpLink: 'MCP सेटअप देखें',
    footnote:
      'React 19 और Tailwind CSS v4 प्रोजेक्ट्स के लिए। बिना पैनल वाली साइट बना रहे हैं? सिर्फ @bonyad/ui से शुरू करें।',
  },
  footer: {
    license: 'MIT लाइसेंस',
    builtWith: '@bonyad/ui से निर्मित',
  },
}

export default hi
