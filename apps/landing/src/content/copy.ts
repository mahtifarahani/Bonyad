export type Locale = 'fa' | 'en'

export const GITHUB_URL = 'https://github.com/mahtifarahani/Bonyad'
export const NPM_UI_URL = 'https://www.npmjs.com/package/@bonyad/ui'

export const packages = [
  {
    name: '@bonyad/ui',
    command: 'pnpm add @bonyad/ui @tabler/icons-react',
    href: NPM_UI_URL,
    en: 'One shadcn/ui design system on Base UI. Share themes, charts, navigation, and inputs across projects.',
    fa: 'دیزاین‌سیستم مشترک بر پایهٔ shadcn/ui و Base UI، از رنگ و تایپوگرافی تا نمودار، منو و ورودی‌ها.',
  },
  {
    name: '@bonyad/ravand',
    command: 'pnpm add @bonyad/ravand',
    href: 'https://www.npmjs.com/package/@bonyad/ravand',
    en: 'Layouts, permissions, forms, and tables for admin panels built on TanStack.',
    fa: 'چیدمان، سطح دسترسی، فرم و جدول برای ساخت پنل مدیریت با TanStack.',
  },
  {
    name: '@bonyad/ui-mcp',
    command: 'pnpm dlx @bonyad/ui-mcp',
    href: 'https://www.npmjs.com/package/@bonyad/ui-mcp',
    en: 'Let agents look up the right component, read its props, and check imports and theme setup.',
    fa: 'ایجنت‌ها کامپوننت مناسب را پیدا می‌کنند، پراپ‌ها را می‌خوانند و ایمپورت‌ها و تنظیمات تم را بررسی می‌کنند.',
  },
  {
    name: '@bonyad/ravand-mcp',
    command: 'pnpm add -D @bonyad/ravand-mcp',
    href: 'https://www.npmjs.com/package/@bonyad/ravand-mcp',
    en: 'Give your coding agent real panel examples and use the CLI to generate and check pages.',
    fa: 'نمونه‌های واقعی پنل برای دستیار کدنویسی و ابزار خط فرمان برای ساخت و بررسی صفحه‌ها.',
  },
]

export const copy = {
  en: {
    brand: 'Bonyad',
    nav: {
      showcase: 'Live demo',
      workflow: 'Panel features',
      agents: 'AI agents',
      packages: 'Packages',
      sketch: 'Sketch',
      docs: 'Docs',
      quickstart: 'Install',
      github: 'GitHub',
      getStarted: 'Get started',
    },
    hero: {
      badge: 'Open source for React',
      titleMain: 'One foundation for',
      titleAccent: 'every admin panel.',
      subtitle:
        'Start with routing, permissions, forms, and tables in place. A shared design system and automated checks keep your team and AI agents writing consistent code.',
      secondaryCta: 'Explore AI guardrails',
      preview: 'Live preview',
      code: 'Code',
      order: 'Order form',
      design: 'Design system',
      mcp: 'AI guardrails',
    },
    workflow: {
      title: 'The parts every panel needs',
      subtitle:
        'Ravand connects TanStack Router, Query, Table, and Form. You keep the APIs you know and skip the wiring on each new page.',
      steps: [
        {
          num: '01',
          title: 'Share the exact view',
          description:
            'Filters, search, sort order, and pagination travel with the URL. Try filtering the orders to see how the link changes.',
          tag: '@bonyad/ravand/table',
        },
        {
          num: '02',
          title: 'Keep formatting out of your API',
          description:
            'A customer can enter Persian digits and pick a Jalali date. Your API still receives a number and an ISO date.',
          tag: '@bonyad/ui',
        },
        {
          num: '03',
          title: 'Reuse a form in a dialog',
          description:
            'Use one form for full-page edits and quick updates. Change a validation rule once and it applies in both places.',
          tag: '@bonyad/ravand/form',
        },
        {
          num: '04',
          title: 'Set access on the route',
          description:
            'Declare a permission once. The sidebar hides restricted pages and the route guard blocks direct links. Try switching roles.',
          tag: '@bonyad/ravand/router',
        },
      ],
    },
    stack: {
      title: 'One design system across every app',
      subtitle:
        'Fix a button once and deliver the change to every panel with a package upgrade. Start with one screen and keep the router you already use.',
    },
    sketch: {
      kicker: 'Sketch',
      title: 'Prototype admin panels by chat',
      subtitle:
        'Describe a screen in plain language, watch a real Ravand panel build live, click any element to leave comments, and run it locally with your own AI key.',
      seeSketch: 'See Sketch',
      runLocally: 'Run it locally',
      terminalTitle: 'Run Sketch on your machine',
      copyLabel: 'Copy Sketch run commands',
      steps: [
        'Clone the repository and build the workspace packages.',
        'Copy the env file and set your API key in apps/sketch/.env.local.',
        'Start Sketch with pnpm --filter @bonyad/sketch dev.',
        'Open http://localhost:6010 in your browser.',
      ],
    },
    cta: {
      title: 'Build your first panel',
      subtitle:
        'Install the packages, then follow the setup guide to connect your routes and build an order form.',
      primary: 'Read the guide',
      secondary: 'View on npm',
      cardTitle: 'Install packages',
      footnote: 'For React 19 and Tailwind CSS v4 projects.',
    },
    footer: {
      license: 'MIT License',
      builtWith: 'Built with @bonyad/ui',
    },
  },
  fa: {
    brand: 'بنیاد',
    nav: {
      showcase: 'دموی زنده',
      workflow: 'امکانات پنل',
      agents: 'ایجنت‌ها',
      packages: 'پکیج‌ها',
      sketch: 'اسکچ',
      docs: 'مستندات',
      quickstart: 'نصب',
      github: 'گیت‌هاب',
      getStarted: 'شروع کنید',
    },
    hero: {
      badge: 'متن‌باز برای ری‌اکت',
      titleMain: 'زیرساخت آماده،',
      titleAccent: 'پنل‌های یکدست',
      subtitle:
        'بنیاد مسیریابی، دسترسی‌ها، فرم و جدول را آماده می‌کند. تیم و ایجنت‌های هوش مصنوعی از یک دیزاین‌سیستم استفاده می‌کنند و بنیاد ساختار کد را خودکار بررسی می‌کند.',
      secondaryCta: 'روش کار ایجنت‌ها',
      preview: 'پیش‌نمایش زنده',
      code: 'کد',
      order: 'فرم سفارش',
      design: 'دیزاین‌سیستم',
      mcp: 'قواعد ایجنت',
    },
    workflow: {
      title: 'امکاناتی که هر پنل لازم دارد',
      subtitle:
        '«روند» مسیریابی، دریافت داده، جدول و فرم را به هم وصل می‌کند. با همان APIهای آشنای TanStack کار می‌کنید و تنظیمات تکراری هر صفحه را کنار می‌گذارید.',
      steps: [
        {
          num: '۰۱',
          title: 'همان فهرست، با یک لینک',
          description:
            'جست‌وجو، فیلتر، ترتیب و شمارهٔ صفحه در آدرس می‌مانند. وضعیت سفارش را تغییر دهید و آدرس جدید را ببینید.',
          tag: '@bonyad/ravand/table',
        },
        {
          num: '۰۲',
          title: 'دادهٔ آماده برای سرور',
          description:
            'کاربر تاریخ جلالی انتخاب می‌کند و مبلغ را با رقم فارسی می‌نویسد. سرور تاریخ ISO و مبلغ عددی می‌گیرد.',
          tag: '@bonyad/ui',
        },
        {
          num: '۰۳',
          title: 'یک فرم در صفحه و پنجره',
          description:
            'همان فرم سفارش را برای ویرایش سریع در پنجره باز کنید. قواعد اعتبارسنجی را یک‌بار تغییر می‌دهید و هر دو جا اعمال می‌شوند.',
          tag: '@bonyad/ravand/form',
        },
        {
          num: '۰۴',
          title: 'یک مجوز برای مسیر و منو',
          description:
            'مجوز را روی مسیر تعریف کنید تا هم نمایش گزینهٔ منو و هم دسترسی با لینک مستقیم کنترل شود. نقش کاربر را تغییر دهید.',
          tag: '@bonyad/ravand/router',
        },
      ],
    },
    stack: {
      title: 'یک دیزاین‌سیستم برای همهٔ پروژه‌ها',
      subtitle:
        'دکمه را یک‌بار اصلاح کنید و با به‌روزرسانی پکیج، تغییر را به همهٔ پنل‌ها برسانید. می‌توانید از یک صفحه شروع کنید و مسیریابی فعلی را نگه دارید.',
    },
    sketch: {
      kicker: 'اسکچ',
      title: 'نمونهٔ اولیهٔ پنل با گفتگو',
      subtitle:
        'صفحه را با زبان ساده توصیف کنید، ساخت زندهٔ پنل واقعی راوند را ببینید، روی هر بخش نظر بدهید و آن را با کلید هوش مصنوعی خودتان روی سیستم اجرا کنید.',
      seeSketch: 'مشاهدهٔ اسکچ',
      runLocally: 'اجرای محلی',
      terminalTitle: 'اجرای اسکچ روی سیستم خودتان',
      copyLabel: 'کپی دستورهای اجرای اسکچ',
      steps: [
        'مخزن را کلون کنید و پکیج‌های فضای کاری را نصب و بیلد کنید.',
        'فایل نمونه را کپی کنید و کلید API را در apps/sketch/.env.local بگذارید.',
        'اسکچ را با دستور pnpm --filter @bonyad/sketch dev اجرا کنید.',
        'آدرس http://localhost:6010 را در مرورگر باز کنید.',
      ],
    },
    cta: {
      title: 'اولین پنل خود را بسازید',
      subtitle:
        'پکیج‌ها را نصب کنید و با راهنمای راه‌اندازی، مسیرها و فرم سفارش را بسازید.',
      primary: 'راهنمای ساخت پنل',
      secondary: 'مشاهده در npm',
      cardTitle: 'نصب پکیج‌ها',
      footnote: 'برای پروژه‌های React 19 و Tailwind CSS 4',
    },
    footer: {
      license: 'مجوز MIT',
      builtWith: 'ساخته‌شده با ‎@bonyad/ui',
    },
  },
}
