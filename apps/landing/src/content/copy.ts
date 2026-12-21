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
      getStarted: 'شروع کنید',
    },
    hero: {
      badge: 'متن‌باز برای ری‌اکت',
      titleMain: 'یک استاندارد،',
      titleAccent: 'ساخت سریع‌تر پنل',
      subtitle:
        'فرم‌ها، جدول‌ها و مسیرها از قبل آماده‌اند. همهٔ تیم‌های سازمان با همین اجزا پنل‌های مدیریتی یکدست می‌سازند.',
      primaryCta: 'شروع کنید',
      secondaryCta: 'گیت‌هاب',
      copied: 'کپی شد',
      livePreviewLabel: 'خروجی زنده و تعاملی',
      tabs: [
        {
          id: 'order',
          file: 'order-form.tsx',
          label: 'فرم سفارش',
          code: `import { useState } from 'react'
import { DatePicker } from '@bonyad/ui/date-picker'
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
        <MoneyInput
          id="amount" value={total}
          onValueChange={setTotal}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="delivery">تاریخ تحویل</FieldLabel>
        <DatePicker
          id="delivery" value={date}
          onValueChange={setDate}
        />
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
      title: 'از فهرست تا ثبت سفارش',
      subtitle:
        'سفارش‌ها را فیلتر کنید، لینک فهرست را به اشتراک بگذارید و همان فرم را در صفحه یا پنجره باز کنید.',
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
      titlePrimary: 'اجزای بنیاد',
      titleMuted: 'و ابزارهای توسعه',
      subtitle:
        'از رنگ‌ها و قلم‌های رابط کاربری تا ابزارهای ساخت و بررسی پنل را ببینید.',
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
          version: 'npm',
          description:
            'کامپوننت‌های shadcn روی Base UI با tailwind-variants، تم مدرن و کنترل‌های فارسی (تقویم جلالی، مبلغ و عدد).',
          command: 'pnpm add @bonyad/ui @tabler/icons-react',
          href: NPM_UI_URL,
        },
        {
          name: '@bonyad/ravand',
          version: 'npm',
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
      showcase: 'Live demo',
      workflow: 'Ravand',
      packages: 'Packages',
      quickstart: 'Quickstart',
      github: 'GitHub',
      getStarted: 'Get started',
    },
    hero: {
      badge: 'Open source for React',
      titleMain: 'One standard.',
      titleAccent: 'Faster panels.',
      subtitle:
        'Give every team in your organization the same starting point for admin panels. Routing, permissions, tables and forms are already wired together.',
      primaryCta: 'Get started',
      secondaryCta: 'View on GitHub',
      copied: 'Copied',
      livePreviewLabel: 'Live Interactive Preview',
      tabs: [
        {
          id: 'order',
          file: 'order-form.tsx',
          label: 'Order Form',
          code: `import { useState } from 'react'
import { Calendar } from '@bonyad/ui/calendar'
import { Popover, PopoverContent,
  PopoverTrigger } from '@bonyad/ui/popover'
import { MoneyInput } from '@bonyad/ui/money-input'
import { Field, FieldLabel } from '@bonyad/ui/field'
import { Button } from '@bonyad/ui/button'

export function OrderForm() {
  const [total, setTotal] = useState<number | null>(2450000)
  const [date, setDate] = useState<Date | undefined>(
    new Date(2026, 11, 21)
  )

  return (
    <form className="grid gap-4">
      <Field>
        <FieldLabel htmlFor="amount">Order Total</FieldLabel>
        <MoneyInput
          id="amount" value={total}
          onValueChange={setTotal}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="delivery">Delivery date</FieldLabel>
        <Popover>
          <PopoverTrigger id="delivery" render={<Button variant="outline" />}>
            {date?.toLocaleDateString('en-US') ?? 'Select date'}
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar mode="single" defaultMonth={date}
              selected={date} onSelect={setDate} />
          </PopoverContent>
        </Popover>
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
      title: 'From order list to order form',
      subtitle:
        'Filter orders, share a link to the results and open the same form on a page or in a dialog.',
      steps: [
        {
          num: '01',
          title: 'Date and money inputs',
          description:
            'Pick a delivery date and enter an invoice amount. Your API gets an ISO date and a number, regardless of the display language.',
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
      titlePrimary: 'The Bonyad stack.',
      titleMuted: 'From UI to CLI.',
      subtitle:
        'Use the components on their own, add Ravand for routing and forms, or connect your editor to the same examples over MCP.',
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
          version: 'npm',
          description:
            'shadcn/ui on Base UI with tailwind-variants, HeroUI-inspired OKLCH theme, RTL/LTR support, and Persian inputs.',
          command: 'pnpm add @bonyad/ui @tabler/icons-react',
          href: NPM_UI_URL,
        },
        {
          name: '@bonyad/ravand',
          version: 'npm',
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
      title: 'Install Bonyad',
      subtitle:
        'Start with the UI library and Ravand. Both are available on npm under the MIT license.',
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
