import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Badge } from '@bonyad/ui/badge'
import { Button, buttonVariants } from '@bonyad/ui/button'
import { DirectionProvider } from '@bonyad/ui/direction'
import { Field, FieldLabel } from '@bonyad/ui/field'
import { Input } from '@bonyad/ui/input'
import { MoneyInput } from '@bonyad/ui/money-input'
import { Switch } from '@bonyad/ui/switch'
import {
  IconArrowLeft,
  IconArrowRight,
  IconBrandGithub,
  IconCheck,
  IconCopy,
  IconFileCode,
  IconTerminal2,
} from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { trackPointer } from '../pointer'
import { copy, GITHUB_URL, type Locale } from '../content/copy'
import { DeliveryDate } from './DeliveryDate'
import { Foundation } from './Foundation'

const INSTALL_CMD = 'pnpm add @bonyad/ui @bonyad/ravand'

interface HeroShowcaseProps {
  locale: Locale
}

export function HeroShowcase({ locale }: HeroShowcaseProps) {
  const t = copy[locale]
  const isFa = locale === 'fa'
  const [activeTab, setActiveTab] = useState<'order' | 'jalali' | 'mcp'>(
    'order',
  )
  const [copied, setCopied] = useState(false)

  // Live playground state

  const [direction, setPreviewDir] = useState<'rtl' | 'ltr'>()
  const previewDir = direction ?? (isFa ? 'rtl' : 'ltr')
  const [customerName, setCustomerName] = useState<string>()
  const [amount, setAmount] = useState<number | null>(2450000)
  const [deliveryDate, setDeliveryDate] = useState<string | null>('2026-12-21')
  const [urgent, setUrgent] = useState(true)
  const [submitted, setSubmitted] = useState(false)
  const [mcpTool, setMcpTool] = useState<'ui' | 'ravand'>('ui')

  const currentTab =
    copy[previewDir === 'rtl' ? 'fa' : 'en'].hero.tabs.find(
      (item) => item.id === activeTab,
    ) ?? t.hero.tabs[0]!

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_CMD)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section id="top" className="border-b border-border pb-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="intro" onPointerMove={trackPointer}>
          <div className="min-w-0">
            <p className="kicker">{t.hero.badge}</p>
            <h1 className="headline">
              {t.hero.titleMain}{' '}
              <span className="block text-primary">{t.hero.titleAccent}</span>
            </h1>
            <p className="mt-6 max-w-[29rem] text-pretty text-base leading-relaxed text-foreground/70 sm:text-lg">
              {t.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3 hero-actions">
              <Link
                to="/docs/start"
                className={buttonVariants({ variant: 'default', size: 'lg' })}
              >
                <span>{t.hero.primaryCta}</span>
                {isFa ? (
                  <IconArrowLeft data-icon="inline-end" />
                ) : (
                  <IconArrowRight data-icon="inline-end" />
                )}
              </Link>

              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({ variant: 'outline', size: 'lg' })}
              >
                <IconBrandGithub data-icon="inline-start" />
                <span>{t.hero.secondaryCta}</span>
              </a>
            </div>

            {/* Copyable quick-install bar */}
            <button
              type="button"
              onClick={handleCopy}
              dir="ltr"
              className="mt-5 inline-flex max-w-full items-center gap-2 py-2 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground sm:text-[13px]"
            >
              <IconTerminal2 className="size-4 shrink-0 text-primary" />
              <span className="text-start wrap-anywhere">{INSTALL_CMD}</span>
              <span className="inline-flex shrink-0 items-center gap-1 px-1 py-0.5 text-[11px] font-sans font-medium text-secondary-foreground">
                {copied ? (
                  <>
                    <IconCheck className="size-3 text-primary" />
                    {t.hero.copied}
                  </>
                ) : (
                  <IconCopy className="size-3" />
                )}
              </span>
            </button>
          </div>

          <Foundation locale={locale} />
        </div>
        <div id="showcase" className="border-t border-border pt-12">
          <p className="kicker">
            {isFa ? '۰۱' : '01'} / {t.nav.showcase}
          </p>
          <h2 className="mt-4 mb-7 text-3xl font-semibold sm:text-4xl">
            {isFa ? 'کامپوننت‌ها را امتحان کنید' : 'Try the components'}
          </h2>
        </div>
        <div className="overflow-clip rounded-xl border border-border bg-card">
          {/* Window Chrome */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/40 px-4 py-2.5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1">
                {t.hero.tabs.map((tab) => {
                  const active = tab.id === activeTab
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setActiveTab(tab.id)
                        setSubmitted(false)
                      }}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                        active
                          ? 'bg-card text-foreground shadow-xs ring-1 ring-border'
                          : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      <IconFileCode className="size-3.5 text-primary" />
                      <span dir="ltr" className="font-mono">
                        {tab.file}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="hidden sm:inline-flex">
                {t.hero.livePreviewLabel}
              </Badge>
              <div
                dir="ltr"
                className="inline-flex items-center rounded-md border border-border bg-card p-0.5 text-[11px]"
              >
                <button
                  type="button"
                  onClick={() => setPreviewDir('rtl')}
                  className={cn(
                    'rounded px-2 py-0.5 font-medium transition-colors',
                    previewDir === 'rtl'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  RTL
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDir('ltr')}
                  className={cn(
                    'rounded px-2 py-0.5 font-medium transition-colors',
                    previewDir === 'ltr'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  LTR
                </button>
              </div>
            </div>
          </div>

          {/* Split Body: Code + Interactive Output */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Code Pane */}
            <div
              dir="ltr"
              className="min-w-0 border-b border-border bg-muted/25 p-5 font-mono text-xs leading-6 text-foreground/90 lg:col-span-6 lg:border-e lg:border-b-0 sm:p-6"
            >
              <div className="mb-3 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>src/modules/Orders/{currentTab.file}</span>
                <span>TypeScript</span>
              </div>
              <pre className="whitespace-pre-wrap wrap-anywhere text-xs leading-5 max-md:max-h-72 max-md:overflow-auto">
                <code>{currentTab.code}</code>
              </pre>
            </div>

            {/* Live Interactive Preview Pane */}
            <div
              className="flex min-w-0 flex-col justify-center bg-background p-4 text-foreground sm:p-8 lg:col-span-6"
              dir={previewDir}
              lang={previewDir === 'rtl' ? 'fa' : 'en'}
            >
              <DirectionProvider direction={previewDir}>
                {activeTab === 'order' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      setSubmitted(true)
                    }}
                    className="mx-auto w-full max-w-md space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold">
                          {previewDir === 'rtl'
                            ? 'ثبت سفارش جدید'
                            : 'Create New Order'}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {previewDir === 'rtl'
                            ? 'کامپوننت‌های واقعی @bonyad/ui — امتحان کنید'
                            : 'Live @bonyad/ui components — try editing'}
                        </p>
                      </div>
                      <Badge variant={submitted ? 'default' : 'secondary'}>
                        {submitted
                          ? previewDir === 'rtl'
                            ? 'ثبت شد ✓'
                            : 'Saved ✓'
                          : previewDir === 'rtl'
                            ? 'پیش‌نویس'
                            : 'Draft'}
                      </Badge>
                    </div>

                    <Field>
                      <FieldLabel htmlFor="hero-customer">
                        {previewDir === 'rtl' ? 'نام مشتری' : 'Customer'}
                      </FieldLabel>
                      <Input
                        id="hero-customer"
                        value={
                          customerName ??
                          (previewDir === 'rtl'
                            ? 'سارا محمدی'
                            : 'Sara Mohammadi')
                        }
                        onChange={(e) => {
                          setCustomerName(e.target.value)
                          setSubmitted(false)
                        }}
                      />
                    </Field>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor="hero-amount">
                          {previewDir === 'rtl' ? 'مبلغ کل' : 'Total Amount'}
                        </FieldLabel>
                        <MoneyInput
                          id="hero-amount"
                          value={amount}
                          onValueChange={(v) => {
                            setAmount(v)
                            setSubmitted(false)
                          }}
                          unit={previewDir === 'rtl' ? 'تومان' : 'IRT'}
                        />
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="hero-date">
                          {previewDir === 'rtl'
                            ? 'تاریخ تحویل (جلالی)'
                            : 'Delivery date'}
                        </FieldLabel>
                        <DeliveryDate
                          locale={previewDir === 'rtl' ? 'fa' : 'en'}
                          id="hero-date"
                          value={deliveryDate}
                          onValueChange={(v) => {
                            setDeliveryDate(v)
                            setSubmitted(false)
                          }}
                        />
                      </Field>
                    </div>

                    <div className="flex items-center justify-between rounded-lg border border-border/80 bg-muted/40 px-3.5 py-2.5">
                      <span className="text-xs font-medium">
                        {previewDir === 'rtl'
                          ? 'ارسال فوری همان‌روز'
                          : 'Same-day express'}
                      </span>
                      <Switch
                        checked={urgent}
                        onCheckedChange={(v) => {
                          setUrgent(v)
                          setSubmitted(false)
                        }}
                        aria-label="Express shipping"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span
                        dir="ltr"
                        className="font-mono text-[11px] text-muted-foreground"
                      >
                        ISO: {deliveryDate ?? 'null'}
                      </span>
                      <Button type="submit" size="sm">
                        {previewDir === 'rtl' ? 'ثبت سفارش' : 'Submit Order'}
                      </Button>
                    </div>
                  </form>
                )}

                {activeTab === 'jalali' && (
                  <div className="mx-auto w-full max-w-md space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <Badge variant="default">
                        {previewDir === 'rtl'
                          ? 'جهت: راست‌به‌چپ (RTL)'
                          : 'Direction: LTR'}
                      </Badge>
                      <span className="font-mono text-xs text-muted-foreground">
                        :lang({previewDir === 'rtl' ? 'fa' : 'en'})
                      </span>
                    </div>
                    <h3 className="text-base font-bold">
                      {previewDir === 'rtl'
                        ? 'تایپوگرافی هوشمند یکان‌بخ و اینتر'
                        : 'Automatic YekanBakh & Inter Font Stack'}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {previewDir === 'rtl'
                        ? 'دکمه‌های RTL و LTR بالای پنجره را بزنید تا چیدمان، جهت آیکون‌ها، فاصله‌های منطقی و فونت بدون تغییر کد عوض شوند.'
                        : 'Toggle RTL / LTR in the window bar above to see logical spacing, icon placement, and language fonts adapt automatically.'}
                    </p>
                    <div className="grid grid-cols-2 gap-2.5 pt-2">
                      <div className="rounded-lg border border-border bg-muted/40 p-3">
                        <div className="text-xs text-muted-foreground">
                          {previewDir === 'rtl' ? 'فونت فعال' : 'Active Font'}
                        </div>
                        <div className="mt-1 font-semibold">
                          {previewDir === 'rtl'
                            ? 'YekanBakh'
                            : 'Inter Variable'}
                        </div>
                      </div>
                      <div className="rounded-lg border border-border bg-muted/40 p-3">
                        <div className="text-xs text-muted-foreground">
                          {previewDir === 'rtl' ? 'کنتراست' : 'Contrast'}
                        </div>
                        <div className="mt-1 font-semibold text-primary">
                          WCAG AA 5.1:1
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'mcp' && (
                  <div
                    dir="ltr"
                    className="mx-auto w-full max-w-md space-y-3 rounded-xl border border-border bg-card p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-primary">
                        MCP Tool Inspector
                      </span>
                      <div className="flex gap-1.5">
                        <Button
                          type="button"
                          size="xs"
                          variant={mcpTool === 'ui' ? 'default' : 'outline'}
                          onClick={() => setMcpTool('ui')}
                        >
                          ui_search
                        </Button>
                        <Button
                          type="button"
                          size="xs"
                          variant={mcpTool === 'ravand' ? 'default' : 'outline'}
                          onClick={() => setMcpTool('ravand')}
                        >
                          ravand_check
                        </Button>
                      </div>
                    </div>
                    <pre className="whitespace-pre-wrap wrap-anywhere rounded-lg border border-border bg-muted/50 p-3.5 font-mono text-[11.5px] leading-relaxed text-foreground">
                      {mcpTool === 'ui'
                        ? `{
  "tool": "bonyad-ui.search_components",
  "query": "تقویم جلالی",
  "match": {
    "name": "DatePicker",
    "import": "@bonyad/ui/date-picker",
    "valueType": "ISO yyyy-MM-dd",
    "status": "ready"
  }
}`
                        : `$ pnpm ravand check apps/demo

✓ routes/        thin files, staticData valid
✓ modules/       ListPage + schemas separated
✓ imports/       all UI from @bonyad/ui/*
✓ rtl-classes/   0 physical ml-/mr-/left-/right-

0 errors · 0 warnings`}
                    </pre>
                  </div>
                )}
              </DirectionProvider>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
