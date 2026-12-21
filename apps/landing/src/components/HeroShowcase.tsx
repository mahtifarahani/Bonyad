import { useState } from 'react'
import { Badge } from '@bonyad/ui/badge'
import { Button, buttonVariants } from '@bonyad/ui/button'
import { DatePicker } from '@bonyad/ui/date-picker'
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
  IconMoon,
  IconSparkles,
  IconSun,
  IconTerminal2,
} from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { copy, GITHUB_URL, type Locale } from '../content/copy'
import { BonyadLogo } from './BonyadLogo'

const INSTALL_CMD = 'pnpm add @bonyad/ui @bonyad/ravand @tabler/icons-react'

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
  const [previewDark, setPreviewDark] = useState(false)
  const [previewDir, setPreviewDir] = useState<'rtl' | 'ltr'>(
    isFa ? 'rtl' : 'ltr',
  )
  const [customerName, setCustomerName] = useState(
    isFa ? 'سارا محمدی' : 'Sara Mohammadi',
  )
  const [amount, setAmount] = useState<number | null>(2450000)
  const [deliveryDate, setDeliveryDate] = useState<string | null>('2026-12-21')
  const [urgent, setUrgent] = useState(true)
  const [submitted, setSubmitted] = useState(false)
  const [mcpTool, setMcpTool] = useState<'ui' | 'ravand'>('ui')

  const currentTab =
    t.hero.tabs.find((item) => item.id === activeTab) ?? t.hero.tabs[0]!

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
    <section
      id="top"
      className="relative overflow-hidden border-b border-border/60 pb-20 pt-14 sm:pb-28 sm:pt-20"
    >
      <div
        aria-hidden="true"
        className="landing-grid pointer-events-none absolute inset-0 mask-[radial-gradient(ellipse_75%_60%_at_50%_0%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="landing-glow pointer-events-none absolute inset-x-0 top-0 h-[520px]"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* Centered Hero Header (Resend-inspired) */}
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <div className="mb-6 flex size-14 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
            <BonyadLogo className="size-8" />
          </div>

          <Badge variant="outline" className="mb-5 gap-2 px-3 py-1">
            <IconSparkles className="size-3.5 text-primary" />
            <span>{t.hero.badge}</span>
          </Badge>

          <h1 className="text-balance text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem] lg:leading-[1.12]">
            {t.hero.titleMain}{' '}
            <span className="text-primary">{t.hero.titleAccent}</span>
          </h1>

          <p className="mt-5 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t.hero.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#quickstart"
              className={buttonVariants({ variant: 'default', size: 'lg' })}
            >
              <span>{t.hero.primaryCta}</span>
              {isFa ? (
                <IconArrowLeft data-icon="inline-end" />
              ) : (
                <IconArrowRight data-icon="inline-end" />
              )}
            </a>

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
            className="mt-6 inline-flex max-w-full items-center gap-3 rounded-full border border-border bg-card/90 px-4 py-2 font-mono text-xs text-muted-foreground shadow-xs transition-colors hover:border-primary/40 hover:text-foreground sm:text-[13px]"
          >
            <IconTerminal2 className="size-4 shrink-0 text-primary" />
            <span className="truncate">{INSTALL_CMD}</span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-sans font-medium text-secondary-foreground">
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

        {/* Interactive Split Showcase Window (Mobbin Resend-inspired) */}
        <div
          id="showcase"
          className="mt-12 overflow-hidden rounded-2xl border border-border bg-card shadow-lg sm:mt-16"
        >
          {/* Window Chrome */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/40 px-4 py-2.5">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-border" />
                <span className="size-2.5 rounded-full bg-border" />
                <span className="size-2.5 rounded-full bg-border" />
              </div>

              <div className="flex items-center gap-1">
                {t.hero.tabs.map((tab) => {
                  const active = tab.id === activeTab
                  return (
                    <button
                      key={tab.id}
                      type="button"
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
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                onClick={() => setPreviewDark((v) => !v)}
                aria-label="Toggle preview theme"
              >
                {previewDark ? (
                  <IconSun className="size-3.5" />
                ) : (
                  <IconMoon className="size-3.5" />
                )}
              </Button>
            </div>
          </div>

          {/* Split Body: Code + Interactive Output */}
          <div className="grid lg:grid-cols-12">
            {/* Code Pane */}
            <div
              dir="ltr"
              className="border-b border-border bg-muted/25 p-5 font-mono text-xs leading-6 text-foreground/90 lg:col-span-6 lg:border-e lg:border-b-0 sm:p-6"
            >
              <div className="mb-3 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>src/modules/Orders/{currentTab.file}</span>
                <span>TypeScript</span>
              </div>
              <pre className="overflow-x-auto whitespace-pre text-[12px] leading-relaxed">
                <code>{currentTab.code}</code>
              </pre>
            </div>

            {/* Live Interactive Preview Pane */}
            <div
              className={cn(
                'flex flex-col justify-center p-5 transition-colors sm:p-8 lg:col-span-6',
                previewDark
                  ? 'dark bg-background text-foreground'
                  : 'bg-background/60 text-foreground',
              )}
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
                        value={customerName}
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
                            : 'Jalali Delivery'}
                        </FieldLabel>
                        <DatePicker
                          id="hero-date"
                          value={deliveryDate}
                          onValueChange={(v) => {
                            setDeliveryDate(v)
                            setSubmitted(false)
                          }}
                          className="w-full"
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

                    <div className="flex items-center justify-between gap-3 pt-1">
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
                    <pre className="overflow-x-auto rounded-lg border border-border bg-muted/50 p-3.5 font-mono text-[11.5px] leading-relaxed text-foreground">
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
