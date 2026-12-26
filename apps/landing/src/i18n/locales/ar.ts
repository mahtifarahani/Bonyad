import type { UiStrings } from '@bonyad/ui/lib/ui-strings'

import type { LandingCopy } from '../types'

const arUiStrings: UiStrings = {
  Close: 'إغلاق',
  'Command Palette': 'لوحة الأوامر',
  'Displays the mobile sidebar.': 'عرض الشريط الجانبي للهاتف.',
  'Go to next page': 'الانتقال إلى الصفحة التالية',
  'Go to previous page': 'الانتقال إلى الصفحة السابقة',
  Loading: 'جارٍ التحميل',
  More: 'المزيد',
  'More pages': 'صفحات أخرى',
  Next: 'التالي',
  'Next slide': 'الشريحة التالية',
  Previous: 'السابق',
  'Previous slide': 'الشريحة السابقة',
  'Search for a command to run...': 'ابحث عن أمر لتشغيله...',
  Sidebar: 'الشريط الجانبي',
  'Toggle Sidebar': 'تبديل الشريط الجانبي',
  'Bottom navigation': 'التنقل السفلي',
  'Choose file': 'اختيار ملف',
  'Choose the month': 'اختيار الشهر',
  'Choose the year': 'اختيار السنة',
  Clear: 'مسح',
  Decrease: 'إنقاص',
  'Drop a file here': 'أفلت ملفاً هنا',
  'Go to next month': 'الانتقال إلى الشهر التالي',
  'Go to previous month': 'الانتقال إلى الشهر السابق',
  Increase: 'زيادة',
  'Or choose one with the button below': 'أو اختر ملفاً بالزر أدناه',
  'Pick a date': 'اختر تاريخاً',
  'Pick a date range': 'اختر نطاقاً زمنياً',
  Remove: 'إزالة',
  Options: 'الخيارات',
  'Search options': 'البحث في الخيارات',
  Selected: 'محدد',
  'Show options': 'عرض الخيارات',
  'Show password': 'إظهار كلمة المرور',
  Today: 'اليوم',
}

const ar: LandingCopy = {
  meta: {
    title: 'Bonyad · لوحات تحكم React لأي لغة، من اليمين إلى اليسار أو العكس',
    description:
      'ابنِ لوحات تحكم React بأي لغة، RTL أو LTR، مع فصل اللغة عن اتجاه القراءة. نظام تصميم مشترك، وتوجيه TanStack، وصلاحيات، وجداول، ونماذج، وفحوصات آلية.',
    sketchTitle: 'Sketch · صمّم نماذج أولية للوحات التحكم عبر المحادثة',
    sketchDescription:
      'Sketch أداة نماذج أولية بالمحادثة مبنية على Bonyad. صف الصفحة بلغة بسيطة ليبني المساعد لوحة Ravand حقيقية ببيانات تجريبية بجانب المحادثة.',
  },
  brand: 'Bonyad',
  uiStrings: arUiStrings,
  nav: {
    mainLabel: 'التنقل الرئيسي',
    showcase: 'عرض حي',
    workflow: 'ميزات اللوحة',
    agents: 'مساعدو الذكاء',
    packages: 'الحزم',
    sketch: 'Sketch',
    docs: 'التوثيق',
    quickstart: 'التثبيت',
    github: 'GitHub',
    getStarted: 'ابدأ الآن',
    languageLabel: 'تغيير اللغة',
    lightMode: 'التبديل إلى الوضع الفاتح',
    darkMode: 'التبديل إلى الوضع الداكن',
  },
  common: {
    copied: 'تم النسخ',
    copyManual: 'حدد النص وانسخه يدوياً',
    pauseAnimation: 'إيقاف الحركة',
    playAnimation: 'تشغيل الحركة',
    pauseWaves: 'إيقاف حركة الأمواج',
    resumeWaves: 'استئناف حركة الأمواج',
  },
  hero: {
    badge: 'مفتوح المصدر لـ React',
    titleMain: 'أساس واحد لكل',
    titleAccent: 'لوحة تحكم.',
    subtitle:
      'ابدأ مع التوجيه والصلاحيات والنماذج والجداول الجاهزة. يعمل بأي لغة، RTL أو LTR، مع ضبط اللغة والاتجاه بشكل مستقل. يضم نصوص الإنجليزية والفارسية مدمجة، وفحوصات آلية للفرق ومساعدي البرمجة.',
    demoCta: 'افتح اللوحة التجريبية',
    secondaryCta: 'استكشف ضوابط الذكاء',
    preview: 'معاينة حية',
    example: 'مثال',
    code: 'الشيفرة',
    order: 'نموذج طلب',
    design: 'نظام التصميم',
    mcp: 'ضوابط الذكاء',
    copyCode: 'نسخ الشيفرة',
    stats: {
      components: 'مكون واجهة',
      fields: 'حقل نموذج TanStack',
      recipes: 'وصفة لوحة جاهزة',
      servers: 'خادما MCP',
    },
    playgroundControls: {
      language: 'لغة المعاينة',
      direction: 'اتجاه المعاينة',
    },
  },
  playground: {
    orderForm: {
      title: 'طلب جديد',
      saved: 'محفوظ',
      draft: 'مسودة',
      customerLabel: 'العميل',
      customerDefault: 'سارة المحمدي',
      totalLabel: 'إجمالي الطلب',
      deliveryLabel: 'تاريخ التسليم',
      expressLabel: 'شحن سريع',
      submit: 'إنشاء الطلب',
    },
    design: {
      title: 'زر واحد في كل اللوحة',
      add: 'إضافة',
      remove: 'إنقاص',
      qty: 'الكمية',
      size: 'الحجم',
    },
    mcp: {
      title: 'مثال لمراجعة شيفرة المساعد',
      uiNote:
        'استورد المساعد زراً محلياً. يعيده فحص الواجهة إلى نظام التصميم المشترك.',
      ravandNote:
        'وضع المساعد طلب API داخل صفحة القائمة. ينبّهه Ravand ويوضح المكان الصحيح للطلبات.',
      connect: 'اربط مساعدك',
    },
  },
  agents: {
    kicker: 'مساعدو الذكاء وسطر الأوامر',
    title: 'قواعد واحدة لفريقك ولمساعدي الذكاء',
    p1: 'بنى فريقك قسم الطلبات، والآن يبني المساعد قسم العملاء. عبر MCP يعثر على المكونات نفسها، ويقرأ خصائصها، ويتّبع أمثلة حقيقية من لوحة العرض.',
    p2BeforeRavand:
      'أمر واحد من @bonyad/ravand-mcp ينشئ ١٨ ملفاً متسقاً لكل قسم. قبل الدمج، شغّل ',
    p2Between: ' لاكتشاف الملفات وطلبات API في غير موضعها، واستخدم ',
    p2AfterUi: ' لرصد النسخ المحلية من المكونات المشتركة.',
    mcpPointer:
      'لبناء لوحة تحكم، أضف @bonyad/ui-mcp و@bonyad/ravand-mcp معاً إلى إعدادات MCP في مساعدك. يعمل تطبيقك بدونهما.',
    connect: 'اربط مساعدك',
    prototype: 'صمّم نماذج مع Sketch',
    moduleStructure: 'بنية الوحدة',
    copyScaffold: 'نسخ أمر التوليد',
    footnote:
      'ملفات مختارة من الوحدة المولّدة. ثبّت @bonyad/ravand-mcp كاعتماد تطوير لتشغيل سطر الأوامر.',
  },
  workflow: {
    title: 'ما تحتاجه كل لوحة تحكم',
    subtitle:
      'يربط Ravand بين TanStack Router وQuery وTable وForm. تحتفظ بواجهات API التي تعرفها وتتجاوز التوصيلات المكررة في كل صفحة.',
    viewImplementation: 'عرض التنفيذ',
    steps: [
      {
        num: '01',
        title: 'شارك نفس العرض بالرابط',
        description:
          'الفلاتر والبحث والترتيب ورقم الصفحة تبقى في الرابط. جرّب تصفية الطلبات ولاحظ تغيّر العنوان.',
        tag: '@bonyad/ravand/table',
      },
      {
        num: '02',
        title: 'أبقِ التنسيق بعيداً عن الـ API',
        description:
          'تتبع الحقول اللغة المختارة: تقويم جلالي وأرقام فارسية في fa-IR، وتقويم ميلادي وفواصل محلية في اللغات الأخرى. يستلم الخادم دائماً رقماً وتاريخ ISO.',
        tag: '@bonyad/ui',
      },
      {
        num: '03',
        title: 'أعد استخدام النموذج في نافذة',
        description:
          'استخدم نموذجاً واحداً للصفحة الكاملة وللتعديل السريع. عدّل قاعدة التحقق مرة واحدة فتسري في المكانين.',
        tag: '@bonyad/ravand/form',
      },
      {
        num: '04',
        title: 'اضبط الصلاحيات على المسار',
        description:
          'عرّف الصلاحية مرة واحدة. يُخفي الشريط الجانبي الصفحات المقيدة ويمنع حارس المسار الروابط المباشرة. جرّب تبديل الدور.',
        tag: '@bonyad/ravand/router',
      },
    ],
    orders: {
      searchLabel: 'البحث في الطلبات',
      searchPlaceholder: 'ابحث في الطلبات…',
      statuses: {
        all: 'الكل',
        paid: 'مدفوع',
        pending: 'قيد الانتظار',
        cancelled: 'ملغى',
      },
      columns: {
        id: 'المعرّف',
        customer: 'العميل',
        total: 'المبلغ',
        status: 'الحالة',
      },
      customers: [
        'أنظمة بارس تك',
        'نجارستان الرقمية',
        'متجر آفا',
        'استوديو رها',
      ],
      empty: 'لا توجد طلبات مطابقة',
    },
    inputs: {
      title: 'حقول متكيفة مع اللغة',
      subtitle: 'تواريخ ومبالغ جاهزة مباشرة للخادم',
      dateLabel: 'تاريخ التسليم',
      amountLabel: 'قيمة الفاتورة',
    },
    sharedForm: {
      title: 'تعديل الطلب',
      subtitle: 'افتح هذا النموذج داخل نافذة منبثقة.',
      quickEdit: 'تعديل سريع',
      dialogTitle: 'تعديل سريع للطلب',
      dialogDescription: 'احفظ لتحديث الطلب مباشرة في الصفحة.',
      orderTitleLabel: 'عنوان الطلب',
      orderTitleDefault: 'اشتراك سنوي للفريق',
      amountLabel: 'المبلغ',
      saved: 'تم الحفظ',
      saveChanges: 'حفظ التغييرات',
    },
    permissions: {
      userRole: 'دور المستخدم',
      viewer: 'مشاهد',
      admin: 'مدير',
      menu: 'القائمة',
      orders: 'الطلبات',
      customers: 'العملاء',
      reports: 'التقارير',
      available: 'صفحة التقارير متاحة.',
      denied: 'الوصول إلى التقارير مرفوض.',
    },
  },
  stack: {
    title: 'ما الحزم التي أحتاجها؟',
    subtitle:
      'حزمتان تدخلان في تطبيقك، وحزمتان أداتان لمساعد الذكاء وسطر الأوامر. حزمة @bonyad/ravand تكمّل @bonyad/ui لبناء لوحات التحكم.',
    rolloutLink: 'اعتماد Bonyad عبر عدة فرق',
    versionNote: 'تشترك الحزم الأربع في رقم إصدار واحد؛ حافظ على تزامنها دائماً.',
    chooserLabel: 'اختر ما تبنيه',
    paths: {
      app: {
        label: 'موقع أو تطبيق',
        summary:
          'استخدم @bonyad/ui للمكونات والسمة، وأضف @bonyad/ui-mcp إذا كنت تبرمج مع مساعد ذكاء اصطناعي.',
        appNote: 'اعتمادات التشغيل لأي تطبيق React 19 مع Tailwind CSS v4.',
        mcpNote:
          'أضف @bonyad/ui-mcp إلى إعدادات MCP في مساعدك ليتعرف على المكونات ويشغّل ui_doctor.',
      },
      panel: {
        label: 'لوحة تحكم',
        summary:
          'أضف @bonyad/ravand فوق @bonyad/ui، واضبط كلا خادمي MCP لمساعدك الذكي.',
        appNote:
          'تتطلب @bonyad/ravand حزمة @bonyad/ui واعتمادات TanStack المرافقة.',
        cliLabel:
          'اعتماد تطوير اختياري لسطر أوامر ravand (ravand add وravand check):',
        mcpNote:
          'تستخدم اللوحة كلاً من ui وravand، لذلك يحتاج مساعدك إلى الخادمين معاً. لا تحتوي @bonyad/ravand-mcp على مكونات الواجهة.',
      },
    },
    groups: {
      inApp: 'في تطبيقك',
      forAssistant: 'لمساعدك الذكي',
      claudeCode: 'Claude Code',
      otherAssistants: 'مساعدون آخرون (Cursor وCodex وملف .mcp.json)',
      mcpDisclaimer:
        'تثبيت حزمة MCP وحده لا يفعل شيئاً حتى تُضاف إلى إعدادات MCP في المساعد. يعمل تطبيقك بدونهما — أضفهما أيضاً إن كنت تكتب الشيفرة بمساعد ذكاء اصطناعي.',
    },
    pairsTitle: 'كيف تقترن الحزم الأربع',
    pairs: {
      ui: 'المكونات والسمة',
      panel: 'طبقة لوحة التحكم',
    },
    whenLabel: 'متى',
    goesWithLabel: 'تعمل مع',
    copyAppCommand: 'نسخ أمر تثبيت التطبيق',
    copyCliCommand: 'نسخ أمر تثبيت CLI',
    copyClaudeCommand: 'نسخ أمر Claude Code',
    copyMcpJson: 'نسخ إعدادات mcpServers',
    packages: {
      '@bonyad/ui': {
        role: 'اعتماد التطبيق',
        what: 'مكونات shadcn/ui على Base UI، ورموز السمة، وحقول متكيفة مع أي لغة، RTL أو LTR.',
        when: 'دائماً — ابدأ من هنا.',
        goesWith: 'أضف @bonyad/ui-mcp إذا كنت تستخدم مساعداً ذكياً.',
      },
      '@bonyad/ui-mcp': {
        role: 'مساعد ذكي · MCP',
        what: 'يعلّم مساعدك مكونات @bonyad/ui وخصائصها وأمثلتها، ويشغّل فحوصات ui_doctor.',
        when: 'عند البرمجة بمساعد ذكاء اصطناعي (لا يُستورد في التطبيق).',
        goesWith:
          'يُضاف بجانب @bonyad/ui؛ وللوحات التحكم أضف @bonyad/ravand-mcp أيضاً.',
      },
      '@bonyad/ravand': {
        role: 'اعتماد التطبيق',
        what: 'يُكمل @bonyad/ui للوحات التحكم: مسارات، جداول مرتبطة بالرابط، نماذج، تخطيطات ونوافذ على TanStack.',
        when: 'عند بناء لوحة تحكم.',
        goesWith: 'يحتاج إلى @bonyad/ui.',
      },
      '@bonyad/ravand-mcp': {
        role: 'MCP وCLI',
        what: 'يعلّم مساعدك @bonyad/ravand بوصفات مختبرة، ويوفّر أداة ravand CLI (ravand add وravand check).',
        when: 'مع @bonyad/ravand — كـ MCP للذكاء أو كاعتماد تطوير لسطر الأوامر بدون ذكاء.',
        goesWith: 'يُضاف بجانب @bonyad/ravand و@bonyad/ui-mcp.',
      },
    },
  },
  sketch: {
    kicker: 'Sketch',
    title: 'ابنِ نماذج أولية للوحات عبر المحادثة',
    subtitle:
      'صف الشاشة بلغة بسيطة، وشاهد لوحة Ravand حقيقية تُبنى أمامك، وانقر على أي عنصر لترك ملاحظاتك، وشغّله محلياً بمفتاح الذكاء الخاص بك.',
    seeSketch: 'تعرّف على Sketch',
    runLocally: 'شغّله محلياً',
    terminalTitle: 'تشغيل Sketch على جهازك',
    copyLabel: 'نسخ أوامر تشغيل Sketch',
    steps: [
      'استنسخ المستودع وابنِ حزم مساحة العمل.',
      'انسخ ملف البيئة وضع مفتاح API في apps/sketch/.env.local.',
      'شغّل Sketch عبر pnpm --filter @bonyad/sketch dev.',
      'افتح http://localhost:6010 في متصفحك.',
    ],
  },
  sketchPage: {
    badge: 'Sketch',
    titleMain: 'صف الشاشة.',
    titleAccent: 'احصل على لوحة عاملة.',
    subtitle:
      'Sketch أداة نماذج أولية بالمحادثة مبنية على Bonyad. صف الصفحة بلغة واضحة؛ يبني المساعد لوحة Ravand حقيقية ببيانات تجريبية، وتظهر المعاينة الحية بجانب المحادثة.',
    open: 'افتح Sketch',
    runLocally: 'تشغيل Sketch',
    guide: 'اقرأ الدليل',
    stepsTitle: 'من جملة واحدة إلى شاشة معتمدة',
    steps: [
      {
        title: 'صف',
        body: 'اكتب ما يجب أن تفعله الصفحة، وأرفق ملف Swagger أو جدولاً أو لقطة شاشة.',
      },
      {
        title: 'ابنِ',
        body: 'يقرأ المساعد وصفات ومكونات Bonyad عبر MCP ويكتب وحدة Ravand حقيقية.',
      },
      {
        title: 'نقّح',
        body: 'أشِر إلى أي عنصر، اترك تعليقاً، عدّل النص في مكانه، وتنقل بين الإصدارات.',
      },
      {
        title: 'اعتمد',
        body: 'يكتب الاعتماد ملخصاً واضحاً لما تم الاتفاق عليه، جاهزاً للفريق.',
      },
    ],
    featuresTitle: 'مبني على نفس أساس لوحتك',
    features: [
      {
        title: 'لوحات Ravand حقيقية',
        body: 'كل عرض هو تطبيق TanStack Router بقوائم وصلاحيات وجداول ونماذج: نفس الشيفرة التي يطلقها فريقك.',
      },
      {
        title: 'فحص عند كل تعديل',
        body: 'تُفحص الاستيرادات والأيقونات ورموز السمة والفئات المنطقية وإعداد اللغة وravand check قبل تحديث المعاينة.',
      },
      {
        title: 'مفتاح الذكاء الخاص بك',
        body: 'اربط أي نقطة نهاية متوافقة مع Anthropic. يبقى المفتاح في متصفحك ولا يخزّنه الخادم أبداً.',
      },
      {
        title: 'فاتح وداكن وللهاتف',
        body: 'تضم المعاينة لوحة الأوامر وتبديل السمة وشريط التنقل السفلي للهاتف كأي لوحة Bonyad حقيقية.',
      },
    ],
    runTitle: 'شغّله بنفسك',
    runSubtitle:
      'يحتاج Sketch إلى Node وChromium. استنسخ المستودع، اضبط نقطة النهاية في .env.local أو داخل التطبيق، ثم شغّله.',
    credit: 'مبني على Sketch من Vigen وMahdi (47vigen.com)',
    demo: {
      caption:
        'عرض متحرك لأداة Sketch: يطلب المستخدم قائمة طلبات، يبني المساعد لوحة Ravand حية بشريط جانبي وشريط أدوات وجدول، ثم يُضاف تعليق على زر الإنشاء لجعله أساسياً وتسميته طلب جديد، فيحدّثه المساعد وتُعتمد الشاشة.',
      appName: 'Sketch',
      threadTitle: 'لوحة الطلبات',
      route: '/orders',
      stages: ['طلب', 'بناء', 'تعليق', 'معتمد'],
      prompt: 'قائمة طلبات مع بحث وفلتر للحالة وزر إنشاء',
      composerPlaceholder: 'صف صفحة أو اطلب تعديلاً…',
      waitingTitle: 'معاينة حية',
      waitingBody: 'ستظهر لوحة Ravand هنا',
      buildSteps: ['قراءة وصفات Bonyad', 'كتابة وحدة الطلبات', 'فحص المعاينة'],
      buildDone: 'لوحة الطلبات جاهزة.',
      selectHint: 'انقر على أي عنصر للتعليق',
      selectActive: 'تم تحديد عنصر واحد',
      pinChip: '#١ · زر الإنشاء',
      comment: 'اجعل هذا الزر أساسياً وسمّه طلب جديد',
      fixStep: 'تحديث زر شريط الأدوات',
      fixDone: 'تم تحديث نمط الزر وعنوانه.',
      approved: 'معتمد',
      approvedNote: 'تم حفظ الملخص للفريق',
      panel: {
        brand: 'Bonyad',
        nav: ['الرئيسية', 'الطلبات', 'العملاء'],
        heading: 'الطلبات',
        search: 'ابحث في الطلبات…',
        filter: 'الحالة: الكل',
        ctaBefore: 'إنشاء',
        ctaAfter: 'طلب جديد',
        columns: ['الطلب', 'العميل', 'الحالة'],
        rows: [
          {
            id: '#1042',
            customer: 'سارة رحيمي',
            status: 'مدفوع',
            variant: 'default',
          },
          {
            id: '#1041',
            customer: 'علي مرادي',
            status: 'قيد الانتظار',
            variant: 'secondary',
          },
          {
            id: '#1040',
            customer: 'ندى كريمي',
            status: 'ملغى',
            variant: 'destructive',
          },
        ],
      },
    },
  },
  cta: {
    title: 'ابنِ لوحتك الأولى',
    subtitle:
      'ثبّت @bonyad/ui و@bonyad/ravand مع اعتماداتها، ثم اتّبع دليل الإعداد لربط المسارات وبناء نموذج طلب.',
    primary: 'اقرأ الدليل',
    secondary: 'عرض على npm',
    cardTitle: 'تثبيت حزم اللوحة',
    packageManager: 'مدير الحزم',
    copyInstall: 'نسخ أمر التثبيت',
    mcpHint:
      'تبرمج مع مساعد ذكي؟ أضف @bonyad/ui-mcp و@bonyad/ravand-mcp إلى إعدادات MCP أيضاً.',
    mcpLink: 'إعداد MCP',
    footnote:
      'لمشاريع React 19 وTailwind CSS v4. تبني موقعاً بلا لوحة تحكم؟ ابدأ بـ @bonyad/ui وحدها.',
  },
  footer: {
    license: 'رخصة MIT',
    builtWith: 'مبني باستخدام @bonyad/ui',
  },
}

export default ar
