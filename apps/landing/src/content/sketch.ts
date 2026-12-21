import { GITHUB_URL, type Locale } from './copy'

/** Where the running Sketch lives. Unset until it is deployed: the page then explains how to run it. */
export const SKETCH_URL: string | undefined =
  import.meta.env.VITE_SKETCH_URL || undefined
export const SKETCH_README = `${GITHUB_URL}/tree/main/apps/sketch#readme`

export interface SketchDemoRow {
  id: string
  customer: string
  status: string
  variant: 'default' | 'secondary' | 'destructive'
}

export interface SketchDemoCopy {
  caption: string
  appName: string
  threadTitle: string
  route: string
  stages: readonly [string, string, string, string]
  prompt: string
  composerPlaceholder: string
  waitingTitle: string
  waitingBody: string
  buildSteps: readonly [string, string, string]
  buildDone: string
  selectHint: string
  selectActive: string
  pinBadge: string
  pinChip: string
  comment: string
  fixStep: string
  fixDone: string
  approved: string
  approvedNote: string
  panel: {
    brand: string
    nav: readonly [string, string, string]
    heading: string
    search: string
    filter: string
    ctaBefore: string
    ctaAfter: string
    columns: readonly [string, string, string]
    rows: readonly SketchDemoRow[]
  }
}

export const sketchCopy: Record<
  Locale,
  {
    title: string
    badge: string
    titleMain: string
    titleAccent: string
    subtitle: string
    open: string
    runLocally: string
    guide: string
    stepsTitle: string
    steps: { title: string; body: string }[]
    featuresTitle: string
    features: { title: string; body: string }[]
    runTitle: string
    runSubtitle: string
    credit: string
    demo: SketchDemoCopy
  }
> = {
  en: {
    title: 'Sketch · Prototype admin panels by chat',
    badge: 'Sketch',
    titleMain: 'Describe a screen.',
    titleAccent: 'Get a working panel.',
    subtitle:
      'Sketch is a chat-driven prototyping tool built on Bonyad. A product person describes a page in Persian; an agent builds a real Ravand panel with mock data, and the live preview sits next to the chat.',
    open: 'Open Sketch',
    runLocally: 'Run Sketch',
    guide: 'Read the guide',
    stepsTitle: 'From a sentence to an approved screen',
    steps: [
      {
        title: 'Describe',
        body: 'Write what the page should do, attach a Swagger file, a sheet or a screenshot.',
      },
      {
        title: 'Build',
        body: 'The agent reads Bonyad’s recipes and components through MCP and writes a real Ravand module.',
      },
      {
        title: 'Refine',
        body: 'Point at any element, comment, edit text in place and step back through versions.',
      },
      {
        title: 'Approve',
        body: 'Approval writes a plain summary of what was agreed, ready for the team.',
      },
    ],
    featuresTitle: 'Built on the same foundation as your panel',
    features: [
      {
        title: 'Real Ravand panels',
        body: 'Every demo is a TanStack Router app with menus, permissions, lists and forms: the code your team ships.',
      },
      {
        title: 'Checked on every write',
        body: 'Imports, icons, theme tokens, logical classes, Persian copy and ravand check run before the preview updates.',
      },
      {
        title: 'Your own AI key',
        body: 'Connect any Anthropic-compatible endpoint. The key stays in your browser; the server never stores it.',
      },
      {
        title: 'Light, dark and mobile',
        body: 'The preview has the command palette, theme toggle and the mobile bottom bar of a real Bonyad panel.',
      },
    ],
    runTitle: 'Run it yourself',
    runSubtitle:
      'Sketch needs Node and Chromium. Clone the repository, set your endpoint in .env.local or in the app, and start it.',
    credit: 'Based on Sketch by Vigen & Mahdi (47vigen.com)',
    demo: {
      caption:
        'Animated Sketch walkthrough: a prompt asks for an orders list, the agent builds a live Ravand panel with sidebar, toolbar and table, a click on the Create button opens a comment asking to make it primary and rename it New order, the agent updates the button in place, and the screen is marked Approved.',
      appName: 'Sketch',
      threadTitle: 'Orders panel',
      route: '/orders',
      stages: ['Prompt', 'Build', 'Comment', 'Approved'],
      prompt: 'An orders list with search, status filter and a create button',
      composerPlaceholder: 'Describe a page or ask for a change…',
      waitingTitle: 'Live preview',
      waitingBody: 'Your Ravand panel will appear here',
      buildSteps: [
        'Reading Bonyad recipes',
        'Writing Orders module',
        'Checking preview',
      ],
      buildDone: 'Orders panel is ready.',
      selectHint: 'Click any element to comment',
      selectActive: '1 element selected',
      pinBadge: '1',
      pinChip: '#1 · Create button',
      comment: 'Make this button primary and call it New order',
      fixStep: 'Updating toolbar button',
      fixDone: 'Updated button style and label.',
      approved: 'Approved',
      approvedNote: 'Summary saved for the team',
      panel: {
        brand: 'Bonyad',
        nav: ['Dashboard', 'Orders', 'Customers'],
        heading: 'Orders',
        search: 'Search orders…',
        filter: 'Status: All',
        ctaBefore: 'Create',
        ctaAfter: 'New order',
        columns: ['Order', 'Customer', 'Status'],
        rows: [
          {
            id: '#1042',
            customer: 'Sara Rahimi',
            status: 'Paid',
            variant: 'default',
          },
          {
            id: '#1041',
            customer: 'Ali Moradi',
            status: 'Pending',
            variant: 'secondary',
          },
          {
            id: '#1040',
            customer: 'Neda Karimi',
            status: 'Cancelled',
            variant: 'destructive',
          },
        ],
      },
    },
  },
  fa: {
    title: 'اسکچ · نمونهٔ اولیهٔ پنل با گفتگو',
    badge: 'اسکچ',
    titleMain: 'صفحه را توصیف کنید،',
    titleAccent: 'پنل آماده تحویل بگیرید.',
    subtitle:
      'اسکچ ابزار ساخت نمونهٔ اولیه با گفتگوست که روی بنیاد ساخته شده. صاحب محصول صفحه را به فارسی توصیف می‌کند؛ ایجنت یک پنل واقعی راوند با دادهٔ نمونه می‌سازد و پیش‌نمایش زنده کنار گفتگو می‌آید.',
    open: 'باز کردن اسکچ',
    runLocally: 'اجرای اسکچ',
    guide: 'راهنما',
    stepsTitle: 'از یک جمله تا صفحهٔ تأییدشده',
    steps: [
      {
        title: 'توصیف',
        body: 'بنویسید صفحه چه کاری کند؛ فایل Swagger، جدول یا تصویر هم پیوست کنید.',
      },
      {
        title: 'ساخت',
        body: 'ایجنت نمونه‌ها و کامپوننت‌های بنیاد را از MCP می‌خواند و یک ماژول واقعی راوند می‌نویسد.',
      },
      {
        title: 'اصلاح',
        body: 'روی هر بخش انگشت بگذارید، نظر بدهید، متن را همان‌جا ویرایش کنید و بین نسخه‌ها برگردید.',
      },
      {
        title: 'تأیید',
        body: 'با تأیید، خلاصه‌ای ساده از توافق برای تیم نوشته می‌شود.',
      },
    ],
    featuresTitle: 'روی همان زیرساخت پنل شما',
    features: [
      {
        title: 'پنل واقعی راوند',
        body: 'هر نمونه یک برنامهٔ TanStack Router با منو، دسترسی، فهرست و فرم است؛ همان کدی که تیم منتشر می‌کند.',
      },
      {
        title: 'بررسی در هر نوشتن',
        body: 'ایمپورت‌ها، آیکن‌ها، توکن‌های رنگ، کلاس‌های منطقی، متن فارسی و ravand check پیش از به‌روز شدن پیش‌نمایش بررسی می‌شوند.',
      },
      {
        title: 'کلید هوش مصنوعی خودتان',
        body: 'هر API سازگار با Anthropic را وصل کنید. کلید فقط در مرورگر شما می‌ماند و سرور آن را ذخیره نمی‌کند.',
      },
      {
        title: 'روشن، تیره و موبایل',
        body: 'پیش‌نمایش پالت فرمان، تغییر پوسته و نوار پایین موبایلِ یک پنل واقعی بنیاد را دارد.',
      },
    ],
    runTitle: 'خودتان اجرا کنید',
    runSubtitle:
      'اسکچ به Node و Chromium نیاز دارد. مخزن را بگیرید، آدرس و کلید API را در .env.local یا داخل برنامه بدهید و اجرا کنید.',
    credit: 'Based on Sketch by Vigen & Mahdi (47vigen.com)',
    demo: {
      caption:
        'نمایش متحرک اسکچ: در گفتگو فهرست سفارش‌ها درخواست می‌شود، ایجنت پنل زندهٔ راوند را با منو، نوار ابزار و جدول می‌سازد، با کلیک روی دکمهٔ ساخت یادداشتی برای تغییر رنگ به اصلی و عنوان «سفارش جدید» ثبت می‌شود، ایجنت همان‌جا دکمه را اصلاح می‌کند و صفحه تأیید می‌شود.',
      appName: 'اسکچ',
      threadTitle: 'پنل سفارش‌ها',
      route: '/orders',
      stages: ['دستور', 'ساخت', 'نظر', 'تأیید'],
      prompt: 'یه لیست سفارش با جستجو، فیلتر وضعیت و دکمهٔ ساخت',
      composerPlaceholder: 'صفحه را توصیف کنید یا تغییری بخواهید…',
      waitingTitle: 'پیش‌نمایش زنده',
      waitingBody: 'پنل راوند شما اینجا ساخته می‌شود',
      buildSteps: [
        'خواندن الگوهای بنیاد',
        'نوشتن ماژول سفارش‌ها',
        'بررسی پیش‌نمایش',
      ],
      buildDone: 'پنل سفارش‌ها آماده شد.',
      selectHint: 'روی هر بخش کلیک کنید تا نظر بدهید',
      selectActive: '۱ بخش انتخاب شد',
      pinBadge: '۱',
      pinChip: '#۱ · دکمهٔ ساخت',
      comment: 'رنگ این دکمه رو اصلی کن و اسمش رو بذار سفارش جدید',
      fixStep: 'ویرایش دکمهٔ نوار ابزار',
      fixDone: 'رنگ و عنوان دکمه به‌روز شد.',
      approved: 'تأیید شد',
      approvedNote: 'خلاصهٔ توافق برای تیم ذخیره شد',
      panel: {
        brand: 'بنیاد',
        nav: ['داشبورد', 'سفارش‌ها', 'مشتری‌ها'],
        heading: 'سفارش‌ها',
        search: 'جستجوی سفارش…',
        filter: 'وضعیت: همه',
        ctaBefore: 'ساخت',
        ctaAfter: 'سفارش جدید',
        columns: ['سفارش', 'مشتری', 'وضعیت'],
        rows: [
          {
            id: '#۱۰۴۲',
            customer: 'سارا رحیمی',
            status: 'پرداخت‌شده',
            variant: 'default',
          },
          {
            id: '#۱۰۴۱',
            customer: 'علی مرادی',
            status: 'در انتظار',
            variant: 'secondary',
          },
          {
            id: '#۱۰۴۰',
            customer: 'ندا کریمی',
            status: 'لغوشده',
            variant: 'destructive',
          },
        ],
      },
    },
  },
}

export const sketchCommands = `git clone ${GITHUB_URL}.git && cd Bonyad
pnpm install && pnpm build
cp apps/sketch/.env.example apps/sketch/.env.local
pnpm --filter @bonyad/sketch dev`
