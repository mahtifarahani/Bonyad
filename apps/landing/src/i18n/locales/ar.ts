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
    benchmarkTitle:
      'اختبار الأداء · بناء لوحات التحكم بالذكاء الاصطناعي على Bonyad',
    benchmarkDescription:
      'الطلبات القصيرة نفسها للنماذج نفسها، على Bonyad وreact-admin وRefine وshadcn/ui، ثم متصفح حقيقي يستخدم كل لوحة. اطّلع على الوقت والتكلفة والنتائج.',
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
    benchmark: 'الاختبار',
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
  faq: {
    title: 'أسئلة شائعة',
    items: [
      {
        question: 'ما هو Bonyad؟',
        answer:
          'Bonyad أساس مفتوح المصدر برخصة MIT لبناء تطبيقات React ولوحات الإدارة. تقدّم @bonyad/ui مكوّنات shadcn/ui المبنية على Base UI في حزمة واحدة مع سمة وحقول إدخال تتبع اللغة. وتضيف @bonyad/ravand طبقة لوحة الإدارة فوق TanStack: المسارات والصلاحيات والجداول والنماذج والتخطيطات والنوافذ الحوارية.',
      },
      {
        question: 'ما الفرق بينه وبين نسخ shadcn/ui إلى مشروعي؟',
        answer:
          'أسماء المكوّنات وخصائصها وبنيتها هي نفسها في shadcn/ui، لكنها تأتي من حزمة npm واحدة بدلًا من ملفات منسوخة في كل مستودع. استورد @bonyad/ui/button بدلًا من @/components/ui/button لتصلك الإصلاحات مع تحديث الإصدار. ويضيف Bonyad أيضًا منتقيات تاريخ وحقول أرقام ومبالغ جاهزة.',
      },
      {
        question: 'هل Ravand إطار CRUD مغلق؟',
        answer:
          'لا. تُعِدّ @bonyad/ravand مكتبات TanStack Router وQuery وTable وForm وتترك واجهاتها البرمجية الأصلية بين يديك. ويمكنك كتابة شيفرة TanStack أو shadcn/ui عادية في أي صفحة.',
      },
      {
        question:
          'هل يدعم اللغات المكتوبة من اليمين إلى اليسار مثل العربية والفارسية؟',
        answer:
          'نعم. تعمل المكوّنات في الاتجاهين، وتُضبط اللغة والاتجاه كلٌّ على حدة. النصوص الإنجليزية والفارسية مضمّنة، ولأي لغة أخرى تمرّر نصوصك. وتحصل الفارسية أيضًا على التقويم الجلالي والأرقام الفارسية وكتابة الأعداد بالكلمات.',
      },
      {
        question: 'ما مساعدات الذكاء الاصطناعي التي تعمل مع Bonyad؟',
        answer:
          'أي مساعد يدعم MCP، ومنها Claude Code وCursor وCodex. تعرّفه @bonyad/ui-mcp بالمكوّنات، وتضيف @bonyad/ravand-mcp وصفات لوحات الإدارة وفحوص البنية. كما تُنشر الوثائق بصيغة Markdown للنماذج اللغوية بدءًا من /llms.txt.',
      },
      {
        question: 'ماذا أحتاج لاستخدامه وكم يكلّف؟',
        answer:
          'تحتاج إلى React 19 وTailwind CSS v4. تعمل @bonyad/ui مع Vite وNext.js App Router، أما @bonyad/ravand فمبنية على TanStack Router. الحزم الأربع مجانية برخصة MIT.',
      },
    ],
  },
  benchmark: {
    badge: 'اختبار أداء Bonyad',
    sampleTitle: 'بيانات تجريبية',
    sampleBody:
      'هذه الأرقام مختلقة لتصميم الصفحة فقط، وستحل محلها الأرقام المقيسة عند انتهاء التجارب.',
    headline: {
      ahead: { main: 'النماذج الرخيصة', accent: 'تنجز أكثر على Bonyad.' },
      looks: { main: 'الطلب نفسه،', accent: 'ولوحة أجمل مع Bonyad.' },
      neutral: { main: 'طلب واحد للجميع،', accent: 'والمتصفح هو الحكم.' },
    },
    subtitle:
      'أعطينا {models} الطلبات القصيرة نفسها على Bonyad وعلى {rivals}، ثم استخدم متصفح حقيقي كل لوحة بنتها.',
    seeResults: 'شاهد النتائج',
    seeMethod: 'كيف قسنا',
    tilesTitle: 'Bonyad مقابل أفضل البقية',
    tilesNote:
      'من {runs} تجربة على Bonyad: مهمتا العملاء والطلبات، بكل النماذج. وللمهمة الفارسية قسمها الخاص.',
    freeNote:
      'عمل {models} ضمن باقة مجانية، فلا سعر له ولا يدخل في حساب التكلفة.',
    metrics: {
      finished: {
        label: 'التجارب المكتملة',
        hint: 'تجارب نجحت فيها كل الفحوص بما لا يتجاوز {max} رسائل.',
        best: 'الأكثر إكمالاً',
      },
      firstScore: {
        label: 'نتيجة الرسالة الأولى',
        hint: 'متوسط نسبة الفحوص الناجحة بعد الرسالة الأولى وحدها.',
        best: 'أفضل بداية',
      },
      prompts: {
        label: 'عدد الرسائل',
        hint: 'متوسط الرسائل المطلوبة. التجربة التي لم تكتمل تُحسب {max}.',
        best: 'أقل رسائل',
      },
      seconds: {
        label: 'الوقت لكل قسم',
        hint: 'وسيط وقت عمل المساعد، بكل رسائل التجربة.',
        best: 'الأسرع',
      },
      costUsd: {
        label: 'التكلفة لكل قسم',
        hint: 'وسيط تكلفة التجربة بالسعر المعلن، بكل رسائلها.',
        best: 'الأرخص',
      },
      lines: {
        label: 'أسطر الشيفرة',
        hint: 'وسيط الأسطر التي أضافتها التجربة، وعليك مراجعتها وصيانتها.',
        best: 'أقل أسطر',
      },
      bestLooking: {
        label: 'اختيار المحكّمين',
        hint: 'نسبة الأصوات التي وضعت تصميم هذه اللوحة أولاً من دون معرفة الأداة.',
        best: 'المفضّلة',
      },
      barriers: {
        label: 'أخطاء إمكانية الوصول',
        hint: 'متوسط عدد العناصر في كل شاشة التي لا تحقق مستوى A أو AA من WCAG، بحسب axe.',
        best: 'أقل أخطاء',
      },
      fitsPhone: {
        label: 'ملاءمة الهاتف',
        hint: 'نسبة اللوحات التي تُقرأ قائمتها على الهاتف من دون تمرير أفقي.',
        best: 'الأكثر ملاءمة',
      },
    },
    longerIsBetter: 'الأطول أفضل.',
    shorterIsBetter: 'الأقصر أفضل.',
    tied: 'تعادل في الصدارة',
    noPrice: 'بلا سعر',
    noRuns: 'لا تجارب',
    ofRuns: '{finished} من {runs} تجربة',
    versus: {
      pointsAhead: 'متقدم على {rival} بفارق {gap} نقطة',
      pointsBehind: 'متأخر عن {rival} بفارق {gap} نقطة',
      less: 'أقل من {rival} بنسبة {gap}',
      more: 'أكثر من {rival} بنسبة {gap}',
      level: 'متعادل مع {rival}',
    },
    tasks: { customers: 'العملاء', orders: 'الطلبات', persian: 'الفارسية' },
    prompt: {
      title: 'هذا هو الطلب كاملاً',
      subtitle:
        'هو ما تكتبه لزميل. لا يذكر مكتبة ولا مكوّناً، وواجهة API موصوفة في ملف بجانبه، والملف واحد للجميع.',
      choose: 'اختر مهمة',
      words: '{count} كلمة',
      copy: 'نسخ الطلب',
      checksTitle: 'ثم فحص المتصفح {count} أمور',
      checksNote:
        'كل فحص ينقر ويكتب ويقرأ في اللوحة كما يفعل أي شخص، ثم ينظر إلى ما وصل إلى الخادم.',
    },
    looks: {
      title: 'الطلب نفسه جنباً إلى جنب',
      titleAhead: 'الطلب نفسه يبدو أجمل مع Bonyad',
      subtitle:
        'صور حقيقية لما بناه {model}، وهو أرخص نموذج اختبرناه. وهي من أول تجربة فُتحت فيها اللوحات الأربع كلها، فلم ينتقِ أحد الأجمل.',
      view: 'اختر الشاشة',
      views: {
        list: 'القائمة',
        second: 'النموذج أو التفاصيل',
        phone: 'الهاتف',
      },
      missing: 'لم تكن في هذه اللوحة شاشة كهذه لتصويرها.',
      note: 'عدد الأصوات {votes}، من {judges}. قارن المحكّمون اللوحات الأربع من تجربة واحدة لكل مهمة ونموذج، من دون أسماء وبترتيب عشوائي. وأخفينا أيضاً شريط قالب Refine الذي يطلب نجمة على GitHub.',
    },
    compare: {
      title: 'الجميع جنباً إلى جنب',
      subtitle:
        'اختر المقياس والنموذج. الكأس لمن هو الأفضل فيه، ولسنا نحن دائماً.',
      metric: 'المقياس',
      model: 'النموذج',
      allModels: 'كل النماذج',
      score: 'يتصدر Bonyad في {won} من {total} مقاييس ({model}).',
      table: 'كل المقاييس لكل أداة، {model}',
    },
    models: {
      titleAhead: 'كل نموذج ينجز أكثر على Bonyad',
      title: 'ما الذي ينجزه كل نموذج',
      subtitle:
        'لا ينبغي أن تحتاج إلى أغلى نموذج لتحصل على لوحة تعمل. هذا أداء كل نموذج بالطلبات نفسها على كل أداة.',
      onBonyad: 'على Bonyad',
    },
    persian: {
      kicker: 'الفارسية والكتابة من اليمين',
      title: 'هنا ملعبنا',
      body: 'المطلوب لوحة فارسية بالكامل من اليمين إلى اليسار، بتواريخ شمسية وأرقام فارسية ومبالغ بالتومان. بُني Bonyad وهذا في الحسبان، فله هنا أفضلية من البداية. لذلك لا تدخل هذه المهمة في أي رقم أعلاه.',
      note: 'كل النماذج، المهمة الفارسية فقط.',
    },
    method: {
      title: 'كيف قسنا',
      subtitle:
        '{runs} تجربة، حتى {date}. لم يقرأ أحد الشيفرة ليمنح درجة: إما أن تعمل اللوحة في المتصفح أو لا تعمل.',
      items: [
        {
          title: 'الطلب نفسه والنماذج نفسها',
          body: 'تحصل كل أداة على النص نفسه وواجهة API نفسها والنماذج نفسها. وصيغة API ليست الافتراضية لأحد، ولا لنا.',
        },
        {
          title: 'بداية رسمية لكل أداة',
          body: 'تنطلق كل أداة من قالبها الرسمي، ومعه ما توصي به وثائقها لمساعدي الذكاء الاصطناعي. ويُثبَّت Bonyad من npm كما تفعل أنت.',
        },
        {
          title: 'الحكم بالاستخدام',
          body: 'يفتح Playwright اللوحة في متصفح حقيقي ويبحث عن الأدوار والتسميات والنصوص. صفحة أو نافذة، قائمة أو تبويب: كل تصميم معقول مقبول.',
        },
        {
          title: 'حتى {max} رسائل',
          body: 'إن فشل شيء، تصل إلى المساعد رسالة واحدة تذكر الفحوص الفاشلة بكلام بسيط. وبعد {max} رسائل تنتهي التجربة كما هي.',
        },
        {
          title: 'كل تجربة محسوبة',
          body: 'بقيت التجارب الفاشلة والبطيئة في النتائج. لم نستبعد إلا ما توقّف دون استجابة أو قطعه مزوّد الذكاء الاصطناعي، ومجموعة واحدة، لكل الأدوات، أبطأها عمل آخر على حاسوبنا.',
        },
        {
          title: 'وقت المساعد فقط',
          body: 'لا يشمل الوقت التثبيت والبناء والفحص. التكلفة بالسعر المعلن للمزوّد، ولا تشمل الأسطر ملفات القفل والملفات المولَّدة.',
        },
      ],
      versions: 'الإصدارات التي اختبرناها',
      authors:
        'أجرى هذا الاختبار مطوّرو Bonyad أنفسهم، فلا تكتفِ بكلامنا. الطلبات والفحوص وبرنامج التشغيل كلها مفتوحة المصدر: اقرأها وشغّلها وأخبرنا إن أخطأنا.',
      source: 'الشيفرة المصدرية للاختبار',
    },
    teaser: {
      neutral: '{runs} تجربة بالطلبات نفسها على Bonyad وعلى {rivals}.',
      link: 'شاهد الاختبار',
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
