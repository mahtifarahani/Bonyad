import { useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Button, buttonVariants } from '@bonyad/ui/button'
import { DirectionProvider } from '@bonyad/ui/direction'
import {
  IconArrowRight,
  IconPalette,
  IconSparkles,
  IconBrandReact,
  IconCode,
  IconEye,
  IconPlugConnected,
  IconReceipt,
  IconTextDirectionLtr,
  IconTextDirectionRtl,
} from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { copy, type Locale } from '../content/copy'
import { CopyButton } from './CopyButton'
import { DesignExample } from './DesignExample'
import { OrderForm } from './OrderForm'
import { Waves } from './Waves'

const tabs = [
  {
    id: 'order',
    icon: IconReceipt,
    files: ['OrderForm.tsx', 'DeliveryDate.tsx'],
  },
  { id: 'design', icon: IconPalette, files: ['DesignExample.tsx'] },
  { id: 'mcp', icon: IconPlugConnected, files: ['.mcp.json'] },
] as const

type ShowcaseData = {
  counts: Record<'components' | 'fields' | 'recipes' | 'servers', number>
  examples: Record<(typeof tabs)[number]['files'][number], string>
}

const { examples, counts } = Object.values(
  import.meta.glob<ShowcaseData>('../content/examples.generated.json', {
    eager: true,
    import: 'default',
  }),
)[0]

export function HeroShowcase({ locale }: { locale: Locale }) {
  const { hero, nav } = copy[locale]
  const fa = locale === 'fa'
  const stats = [
    [
      counts.components,
      fa ? 'کامپوننت رابط کاربری' : 'UI components',
      '/docs/ui/button',
    ],
    [
      counts.fields,
      fa ? 'فیلد آمادهٔ فرم' : 'TanStack Form fields',
      '/docs/ravand/fields',
    ],
    [
      counts.recipes,
      fa ? 'نمونه از پنل واقعی' : 'Working panel recipes',
      '/docs/recipes/setup',
    ],
    [counts.servers, fa ? 'سرور MCP' : 'MCP servers', '/docs/agents'],
  ] as const

  return (
    <section id="top" className="border-b">
      <div className="intro">
        <div className="relative mx-auto max-w-5xl px-4 text-center">
          <p className="eyebrow">
            <IconBrandReact className="size-5 text-primary" />
            {hero.badge}
          </p>
          <h1 className="headline">
            {hero.titleMain} <span className="block">{hero.titleAccent}</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-balance text-foreground/70 sm:text-lg">
            {hero.subtitle}
          </p>
          <div className="hero-actions mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link to="/docs/start" className={buttonVariants({ size: 'lg' })}>
              {nav.getStarted}
              <IconArrowRight
                className="rtl:rotate-180"
                data-icon="inline-end"
              />
            </Link>
            <a
              href="#agents"
              className={buttonVariants({ variant: 'outline', size: 'lg' })}
            >
              <IconSparkles data-icon="inline-start" />
              {hero.secondaryCta}
            </a>
          </div>
        </div>
        <Waves locale={locale} />
      </div>

      <div className="mx-auto max-w-6xl px-3 sm:px-6">
        <Playground locale={locale} />
        <div className="metrics grid grid-cols-2 gap-y-7 py-12 sm:grid-cols-4 sm:py-16">
          {stats.map(([count, label, to]) => (
            <Link key={to} to={to} className="group text-center">
              <strong className="block text-4xl font-semibold tracking-tight transition-colors group-hover:text-primary sm:text-5xl">
                {count.toLocaleString(locale)}
              </strong>
              <span className="mt-2 inline-block text-sm text-muted-foreground group-hover:text-foreground">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

function Playground({ locale }: { locale: Locale }) {
  const { hero, nav } = copy[locale]
  const fa = locale === 'fa'
  const [tab, setTab] = useState<(typeof tabs)[number]>(tabs[0])
  const [fileIndex, setFileIndex] = useState(0)
  const [showCode, setShowCode] = useState(false)
  const [direction, setDirection] = useState<'rtl' | 'ltr'>()
  const dir = direction ?? (fa ? 'rtl' : 'ltr')
  const lang = dir === 'rtl' ? 'fa' : 'en'
  const file = tab.files[fileIndex]
  const source = useRef<HTMLDivElement>(null)

  return (
    <section id="showcase" className="playground" aria-label={nav.showcase}>
      <h2 className="sr-only">{nav.showcase}</h2>
      <div className="workbench overflow-clip rounded-xl border bg-card">
        <div className="workbench-bar flex flex-wrap items-center justify-between gap-2 border-b px-2 py-2.5 sm:px-4">
          <div className="examples flex items-center gap-1">
            {tabs.map((item) => (
              <Button
                key={item.id}
                type="button"
                variant={item.id === tab.id ? 'secondary' : 'ghost'}
                size="sm"
                aria-pressed={item.id === tab.id}
                onClick={() => {
                  setTab(item)
                  setFileIndex(0)
                }}
                className="text-muted-foreground aria-pressed:text-foreground"
              >
                <item.icon
                  data-icon="inline-start"
                  className={item.id === tab.id ? 'text-primary' : ''}
                />
                {hero[item.id]}
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-4 max-lg:w-full max-lg:justify-between">
            <span className="hidden items-center gap-2 text-xs text-muted-foreground lg:inline-flex">
              <span className="size-1.5 rounded-full bg-primary ring-4 ring-primary/12" />
              {tab.id === 'mcp' ? (fa ? 'مثال' : 'Example') : hero.preview}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onClick={() => setShowCode(!showCode)}
            >
              {showCode ? <IconEye /> : <IconCode />}
              {showCode ? hero.preview : hero.code}
            </Button>
            <div
              dir="ltr"
              className="inline-flex rounded-md border bg-background p-0.5"
            >
              {(['ltr', 'rtl'] as const).map((value) => (
                <Button
                  key={value}
                  variant={value === dir ? 'secondary' : 'ghost'}
                  type="button"
                  size="xs"
                  aria-pressed={dir === value}
                  onClick={() => {
                    setDirection(value)
                    setShowCode(false)
                  }}
                >
                  {value === 'ltr' ? (
                    <IconTextDirectionLtr />
                  ) : (
                    <IconTextDirectionRtl />
                  )}
                  {value.toUpperCase()}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-1 lg:grid-cols-2">
          <div
            className={cn(
              'source-pane flex min-w-0 flex-col lg:border-e',
              !showCode && 'max-lg:hidden',
            )}
          >
            <div
              dir="ltr"
              className="flex items-center justify-between gap-1 border-b px-2 text-xs text-muted-foreground sm:px-4"
            >
              <div className="flex flex-wrap gap-x-4">
                {tab.files.length === 1 ? (
                  <span className="inline-flex min-h-11 items-center gap-2 font-mono text-foreground">
                    <IconCode size={16} className="text-primary" /> {file}
                  </span>
                ) : (
                  tab.files.map((name, i) => (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={file === name}
                      onClick={() => setFileIndex(i)}
                      className="inline-flex min-h-11 items-center gap-1.5 font-mono transition-colors hover:text-foreground aria-pressed:text-foreground"
                    >
                      {file === name && (
                        <IconCode size={16} className="text-primary" />
                      )}
                      {name}
                    </button>
                  ))
                )}
              </div>
              <CopyButton
                key={file}
                locale={locale}
                label={fa ? 'کپی کد' : 'Copy code'}
                getText={() => source.current!.textContent}
              />
            </div>
            <div
              dir="ltr"
              key={file}
              ref={source}
              className="example-source"
              dangerouslySetInnerHTML={{ __html: examples[file] }}
            />
          </div>
          <div
            className={cn(
              'preview-pane grid min-w-0 place-items-center p-3 sm:p-8',
              showCode && 'max-lg:hidden',
            )}
          >
            <div
              lang={lang}
              dir={dir}
              className="@container w-full max-w-md rounded-xl border bg-card p-4 shadow-lg sm:p-6"
            >
              <DirectionProvider direction={dir}>
                <div hidden={tab.id !== 'order'}>
                  <OrderForm locale={lang} />
                </div>
                {tab.id === 'design' && <DesignExample locale={lang} />}
                {tab.id === 'mcp' && <McpExample locale={lang} />}
              </DirectionProvider>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function McpExample({ locale }: { locale: Locale }) {
  const [ui, setUi] = useState(false)
  const fa = locale === 'fa'
  return (
    <div className="space-y-4">
      <h3 className="font-semibold">
        {fa ? 'نمونهٔ بررسی کد ایجنت' : 'Example code review'}
      </h3>
      <div className="flex flex-wrap gap-2" dir="ltr">
        <Button
          size="sm"
          variant={ui ? 'outline' : 'secondary'}
          aria-pressed={!ui}
          onClick={() => setUi(false)}
        >
          ravand_check
        </Button>
        <Button
          size="sm"
          variant={ui ? 'secondary' : 'outline'}
          aria-pressed={ui}
          onClick={() => setUi(true)}
        >
          ui_doctor
        </Button>
      </div>
      <p className="text-sm leading-relaxed">
        {ui
          ? fa
            ? 'ایجنت دکمه را از مسیر محلی گرفته است. بررسی رابط کاربری، کامپوننت مشترک تیم را پیشنهاد می‌دهد.'
            : 'An agent imported a local button. The UI check points it back to the shared design system.'
          : fa
            ? 'ایجنت درخواست شبکه را در صفحهٔ فهرست نوشته است. روند محل درست آن را در ماژول سفارش‌ها نشان می‌دهد.'
            : 'An agent put an API call in the list page. Ravand flags it and shows where requests belong.'}
      </p>
      <div
        dir="ltr"
        className="space-y-2 rounded-md bg-muted/60 p-4 font-mono text-xs leading-6 wrap-anywhere"
      >
        <p className="text-destructive">
          {ui ? '− @/components/ui/button' : '− modules/Orders/ListPage.tsx'}
        </p>
        <p className="text-primary">
          {ui ? '+ @bonyad/ui/button' : '+ modules/Orders/api.ts'}
        </p>
      </div>
      <Link
        to="/docs/agents"
        className="inline-flex items-center gap-2 text-sm font-medium text-primary"
      >
        {fa ? 'اتصال ایجنت' : 'Connect your agent'}{' '}
        <IconArrowRight size={16} className="rtl:rotate-180" />
      </Link>
    </div>
  )
}
