export type Locale = 'fa' | 'en'

export const GITHUB_URL = 'https://github.com/mahtifarahani/Bonyad'
export const NPM_UI_URL = 'https://www.npmjs.com/package/@bonyad/ui'
export const NPM_RAVAND_URL = 'https://www.npmjs.com/package/@bonyad/ravand'

export interface CopyBundle {
  brand: string
  tagline: string
  nav: {
    showcase: string
    workflow: string
    packages: string
    quickstart: string
    github: string
    getStarted: string
  }
  hero: {
    badge: string
    titleMain: string
    titleAccent: string
    subtitle: string
    primaryCta: string
    secondaryCta: string
    copied: string
    livePreviewLabel: string
    tabs: {
      id: 'order' | 'jalali' | 'mcp'
      file: string
      label: string
      code: string
    }[]
  }
  workflow: {
    eyebrow: string
    title: string
    subtitle: string
    steps: {
      num: string
      title: string
      description: string
      tag: string
    }[]
  }
  bento: {
    titlePrimary: string
    titleMuted: string
    subtitle: string
    dxCards: {
      title: string
      description: string
      badge: string
    }[]
    packagesHeading: string
    packages: {
      name: string
      version: string
      description: string
      command: string
      href: string
    }[]
  }
  cta: {
    title: string
    subtitle: string
    primary: string
    secondary: string
    cardTitle: string
    cardDesc: string
    footnote: string
  }
  footer: {
    summary: string
    license: string
    builtWith: string
  }
}

export const copy: Record<Locale, CopyBundle> = {
  fa: {
    brand: 'بنیاد',
    tagline: 'فاندیشن متن‌باز UI و پنل ادمین',
    nav: {
      showcase: 'پیش‌نمایش زنده',
      workflow: 'معماری روند',
      packages: 'پکیج‌ها',
      quickstart: 'شروع سریع',
      github: 'گیت‌هاب',
      getStarted: 'نصب سریع',
    },
    hero: {
      badge: 'متن‌باز · v0.1.0 · دوزبانه RTL و LTR',
      titleMain: 'ساخت پنل‌های ادمین',
      titleAccent: 'با استاندارد جهانی و قلب فارسی',
      subtitle:
        'فاندیشن رابط کاربری بر پایه shadcn/ui و Base UI همراه با لایه پنل TanStack. تاریخ جلالی، ورودی مبلغ و ارقام فارسی، فیلتر در URL و سرورهای MCP آماده برای هوش مصنوعی.',
      primaryCta: 'شروع سریع',
      secondaryCta: 'مشاهده در گیت‌هاب',
      copied: 'کپی شد',
      livePreviewLabel: 'خروجی زنده و تعاملی',
      tabs: [
        {
          id: 'order',
          file: 'order-form.tsx',
          label: 'فرم سفارش',
          code: `import { DatePicker } from '@bonyad/ui/date-picker'
import { MoneyInput } from '@bonyad/ui/money-input'
import { Field, FieldLabel } from '@bonyad/ui/field'
import { Button } from '@bonyad/ui/button'

export function OrderForm() {
  const [total, setTotal] = useState<number | null>(2450000)
  const [date, setDate] = useState<string | null>('2026-12-21')

  return (
    <form className="grid gap-4">
      <Field>
        <FieldLabel htmlFor="amount">مبلغ سفارش</FieldLabel>
        <MoneyInput id="amount" value={total} onValueChange={setTotal} />
      </Field>
      <Field>
        <FieldLabel htmlFor="delivery">تاریخ تحویل</FieldLabel>
        <DatePicker id="delivery" value={date} onValueChange={setDate} />
      </Field>
      <Button type="submit">ثبت سفارش</Button>
    </form>
  )
}`,
        },
        {
          id: 'jalali',
          file: 'rtl-controls.tsx',
          label: 'دوزبانه RTL/LTR',
          code: `import { DirectionProvider } from '@bonyad/ui/direction'
import { Badge } from '@bonyad/ui/badge'
import { Switch } from '@bonyad/ui/switch'

export function BilingualPanel({ dir }: { dir: 'rtl' | 'ltr' }) {
  return (
    <DirectionProvider direction={dir}>
      <section className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <Badge variant="secondary">YekanBakh + Inter</Badge>
          <p className="text-sm text-muted-foreground">
            کلاس‌های منطقی ms- / ps- / start- برای هر دو جهت
          </p>
        </div>
        <Switch defaultChecked aria-label="حالت خودکار" />
      </section>
    </DirectionProvider>
  )
}`,
        },
        {
          id: 'mcp',
          file: '.mcp.json',
          label: 'MCP و CLI',
          code: `{
  "mcpServers": {
    "bonyad-ui": {
      "command": "pnpm",
      "args": ["dlx", "@bonyad/ui-mcp"]
    },
    "bonyad-ravand": {
      "command": "pnpm",
      "args": ["dlx", "@bonyad/ravand-mcp"]
    }
  }
}

# ساخت خودکار لیست و فرم مشتری با CLI روند:
$ pnpm ravand add list form Customers
$ pnpm ravand check`,
        },
      ],
    },
    workflow: {
      eyebrow: 'معماری یکپارچه',
      title: 'ابزارهای انعطاف‌پذیر، ساخته شده برای پنل‌های واقعی',
      subtitle:
        'یک پنل سفارش چیزی بیشتر از جدول است: فیلترهای ماندگار در URL، فرم مشترک بین صفحه و دیالوگ، و کنترل‌های بومی فارسی.',
      steps: [
        {
          num: '۰۱',
          title: 'کامپوننت‌های بومی فارسی و shadcn',
          description:
            'تقویم جلالی، ورودی مبلغ تومان با جداکننده ارقام فارسی، و تمام کامپوننت‌های shadcn روی Base UI با پالت OKLCH و کنتراست WCAG AA.',
          tag: '@bonyad/ui',
        },
        {
          num: '۰۲',
          title: 'لیست‌های همگام با URL در روند',
          description:
            'فیلتر، جستجو، مرتب‌سازی و صفحه‌بندی مستقیماً در آدرس صفحه ذخیره می‌شوند تا با رفرش یا اشتراک‌گذاری لینک دقیقاً همان نما باز شود.',
          tag: '@bonyad/ravand/table',
        },
        {
          num: '۰۳',
          title: 'یک فرم، هم در صفحه هم در دیالوگ',
          description:
            'فرم‌ها مستقل از چیدمان صفحه ساخته می‌شوند؛ دقیقاً همان کامپوننت فرم را هم در مسیر اختصاصی و هم داخل FormDialog استفاده کنید.',
          tag: '@bonyad/ravand/form',
        },
        {
          num: '۰۴',
          title: 'توسعه با هوش مصنوعی، MCP و Sketch',
          description:
            'ایجنْت‌ها از طریق سرورهای MCP کامپوننت‌ها و الگوها را جستجو می‌کنند، با ravand CLI فایل می‌سازند و ساختار پروژه را بررسی می‌کنند.',
          tag: '@bonyad/ravand-mcp',
        },
      ],
    },
    bento: {
      titlePrimary: 'تمرکز روی محصول.',
      titleMuted: 'فاندیشن با بنیاد.',
      subtitle:
        'از توکن‌های طراحی و دسترسی‌پذیری گرفته تا اسکن ساختار پنل — همه لایه‌ها آماده و بدون قفل‌شدن روی فریم‌ورک خاص هستند.',
      dxCards: [
        {
          title: 'سیستم طراحی OKLCH و دوزبانه واقعی',
          description:
            'فونت YekanBakh برای فارسی و Inter برای انگلیسی به‌صورت خودکار با :lang() سوئیچ می‌شوند. تم روشن و تاریک با استاندارد کنتراست WCAG AA.',
          badge: 'Design Tokens',
        },
        {
          title: 'همراه اول ایجنت‌های کدنویسی',
          description:
            'API استاندارد shadcn و TanStack یعنی هر مهندس و هر ایجنت AI از روز اول با بنیاد آشناست — به علاوه دستور ravand check برای تضمین کیفیت.',
          badge: 'AI-Ready MCP',
        },
      ],
      packagesHeading: 'چهار پکیج ماژولار روی npm',
      packages: [
        {
          name: '@bonyad/ui',
          version: 'v0.1.0',
          description:
            'کامپوننت‌های shadcn روی Base UI با tailwind-variants، تم مدرن و کنترل‌های فارسی (تقویم جلالی، مبلغ و عدد).',
          command: 'pnpm add @bonyad/ui @tabler/icons-react',
          href: NPM_UI_URL,
        },
        {
          name: '@bonyad/ravand',
          version: 'v0.1.0',
          description:
            'لایه پنل ادمین روی TanStack Router، Query، Table و Form با چیدمان آماده، تب‌ها، دیالوگ و گارد دسترسی.',
          command: 'pnpm add @bonyad/ravand',
          href: NPM_RAVAND_URL,
        },
        {
          name: '@bonyad/ui-mcp',
          version: 'MCP',
          description:
            'سرور MCP برای جستجوی کامپوننت به فارسی و انگلیسی، دریافت نمونه کد و بررسی صحت نصب در پروژه.',
          command: 'pnpm dlx @bonyad/ui-mcp',
          href: GITHUB_URL,
        },
        {
          name: '@bonyad/ravand-mcp',
          version: 'MCP + CLI',
          description:
            'الگوهای واقعی پنل، مستندات TSDoc، تولید سریع صفحات با ravand add و کنترل معماری با ravand check.',
          command: 'pnpm add -D @bonyad/ravand-mcp',
          href: GITHUB_URL,
        },
      ],
    },
    cta: {
      title: 'ساخت پنل بعدی را شروع کنید',
      subtitle:
        'متن‌باز تحت لایسنس MIT. مستقیم از npm نصب کنید و در چند دقیقه اولین لیست و فرم دوزبانه خود را بالا بیاورید.',
      primary: 'مخزن گیت‌هاب',
      secondary: 'مشاهده در npm',
      cardTitle: 'نصب در یک دستور',
      cardDesc:
        'قابل اجرا در پروژه‌های Vite و React 19 با پشتیبانی کامل TypeScript.',
      footnote:
        'به همراه پشتیبانی کامل از Tailwind CSS v4، Base UI و TanStack.',
    },
    footer: {
      summary: 'بنیاد · فاندیشن متن‌باز UI و پنل ادمین دوزبانه (RTL و LTR)',
      license: 'لایسنس MIT',
      builtWith: 'ساخته شده با @bonyad/ui',
    },
  },
  en: {
    brand: 'Bonyad',
    tagline: 'Open-Source UI & Admin Panel Foundation',
    nav: {
      showcase: 'Live Demo',
      workflow: 'Ravand',
      packages: 'Packages',
      quickstart: 'Quickstart',
      github: 'GitHub',
      getStarted: 'Get Started',
    },
    hero: {
      badge: 'Open Source · v0.1.0 · Bilingual RTL & LTR',
      titleMain: 'Build bilingual admin panels',
      titleAccent: 'with shadcn/ui and TanStack',
      subtitle:
        'An open-source UI and panel foundation on Base UI and TanStack. Native Jalali date pickers, Persian money inputs, URL-synced tables, and MCP servers built for AI-assisted teams.',
      primaryCta: 'Get Started',
      secondaryCta: 'View on GitHub',
      copied: 'Copied',
      livePreviewLabel: 'Live Interactive Preview',
      tabs: [
        {
          id: 'order',
          file: 'order-form.tsx',
          label: 'Order Form',
          code: `import { DatePicker } from '@bonyad/ui/date-picker'
import { MoneyInput } from '@bonyad/ui/money-input'
import { Field, FieldLabel } from '@bonyad/ui/field'
import { Button } from '@bonyad/ui/button'

export function OrderForm() {
  const [total, setTotal] = useState<number | null>(2450000)
  const [date, setDate] = useState<string | null>('2026-12-21')

  return (
    <form className="grid gap-4">
      <Field>
        <FieldLabel htmlFor="amount">Order Total</FieldLabel>
        <MoneyInput id="amount" value={total} onValueChange={setTotal} />
      </Field>
      <Field>
        <FieldLabel htmlFor="delivery">Delivery Date</FieldLabel>
        <DatePicker id="delivery" value={date} onValueChange={setDate} />
      </Field>
      <Button type="submit">Create Order</Button>
    </form>
  )
}`,
        },
        {
          id: 'jalali',
          file: 'rtl-controls.tsx',
          label: 'RTL & LTR',
          code: `import { DirectionProvider } from '@bonyad/ui/direction'
import { Badge } from '@bonyad/ui/badge'
import { Switch } from '@bonyad/ui/switch'

export function BilingualPanel({ dir }: { dir: 'rtl' | 'ltr' }) {
  return (
    <DirectionProvider direction={dir}>
      <section className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <Badge variant="secondary">YekanBakh + Inter</Badge>
          <p className="text-sm text-muted-foreground">
            Logical properties (ms- / ps- / start-) across both directions
          </p>
        </div>
        <Switch defaultChecked aria-label="Auto direction" />
      </section>
    </DirectionProvider>
  )
}`,
        },
        {
          id: 'mcp',
          file: '.mcp.json',
          label: 'MCP & CLI',
          code: `{
  "mcpServers": {
    "bonyad-ui": {
      "command": "pnpm",
      "args": ["dlx", "@bonyad/ui-mcp"]
    },
    "bonyad-ravand": {
      "command": "pnpm",
      "args": ["dlx", "@bonyad/ravand-mcp"]
    }
  }
}

# Scaffold a full feature & verify structure:
$ pnpm ravand add list form Customers
$ pnpm ravand check`,
        },
      ],
    },
    workflow: {
      eyebrow: 'How it works',
      title: 'Flexible panel workflows, built for real teams',
      subtitle:
        'An admin panel needs more than a table. Keep filters in the URL, reuse forms across pages and dialogs, and ship Persian & English interfaces from one codebase.',
      steps: [
        {
          num: '01',
          title: 'shadcn/ui on Base UI + Persian inputs',
          description:
            'Jalali calendar, Persian number and money inputs, and every shadcn component styled with OKLCH tokens and WCAG AA contrast.',
          tag: '@bonyad/ui',
        },
        {
          num: '02',
          title: 'URL-synced lists & pagination',
          description:
            'Search, filters, sorting, and offset or cursor pagination live in the URL via TanStack Router and Table — reloads and shared links just work.',
          tag: '@bonyad/ravand/table',
        },
        {
          num: '03',
          title: 'One form for pages and dialogs',
          description:
            'Pages and forms stay cleanly separated. Drop the exact same form component onto a full route or inside a FormDialog.',
          tag: '@bonyad/ravand/form',
        },
        {
          num: '04',
          title: 'MCP servers, CLI & Sketch',
          description:
            'AI agents look up components and recipes over MCP, scaffold features with ravand add, and enforce architecture with ravand check.',
          tag: '@bonyad/ravand-mcp',
        },
      ],
    },
    bento: {
      titlePrimary: 'Focus on your product.',
      titleMuted: 'We handle the foundation.',
      subtitle:
        'Zero proprietary lock-in. Everything stays standard shadcn/ui and TanStack so every engineer — and every AI agent — is productive immediately.',
      dxCards: [
        {
          title: 'OKLCH Surface Ladder & True Bilingual Typography',
          description:
            'Automatic :lang() switching between YekanBakh and Inter, logical CSS everywhere, and calibrated light & dark surfaces that pass WCAG AA.',
          badge: 'Design Tokens',
        },
        {
          title: 'First-Class AI & Developer Experience',
          description:
            'Ship faster with @bonyad/ui-mcp and @bonyad/ravand-mcp: instant component lookup, live recipes, CLI scaffolding, and automated structure checks.',
          badge: 'AI-Ready MCP',
        },
      ],
      packagesHeading: 'Four modular npm packages',
      packages: [
        {
          name: '@bonyad/ui',
          version: 'v0.1.0',
          description:
            'shadcn/ui on Base UI with tailwind-variants, HeroUI-inspired OKLCH theme, RTL/LTR support, and Persian inputs.',
          command: 'pnpm add @bonyad/ui @tabler/icons-react',
          href: NPM_UI_URL,
        },
        {
          name: '@bonyad/ravand',
          version: 'v0.1.0',
          description:
            'TanStack Router, Query, Table, and Form conventions for admin panels: layouts, URL filters, tabs, and dialogs.',
          command: 'pnpm add @bonyad/ravand',
          href: NPM_RAVAND_URL,
        },
        {
          name: '@bonyad/ui-mcp',
          version: 'MCP',
          description:
            'MCP server for searching components in English or Persian, inspecting examples, and auditing app UI setup.',
          command: 'pnpm dlx @bonyad/ui-mcp',
          href: GITHUB_URL,
        },
        {
          name: '@bonyad/ravand-mcp',
          version: 'MCP + CLI',
          description:
            'Real panel recipes, TSDoc API lookup, feature scaffolding via ravand add, and structure linting via ravand check.',
          command: 'pnpm add -D @bonyad/ravand-mcp',
          href: GITHUB_URL,
        },
      ],
    },
    cta: {
      title: 'Start building today',
      subtitle:
        'Open source under the MIT license. Install directly from npm and ship your next RTL or LTR admin panel in minutes.',
      primary: 'Explore GitHub',
      secondary: 'View on npm',
      cardTitle: 'Install in one command',
      cardDesc:
        'Works with Vite, React 19, Tailwind CSS v4, and strict TypeScript.',
      footnote: 'Built on Base UI, TanStack, and Tailwind Variants.',
    },
    footer: {
      summary:
        'Bonyad · Open-source bilingual (RTL & LTR) UI & admin panel foundation',
      license: 'MIT License',
      builtWith: 'Built with @bonyad/ui',
    },
  },
}
