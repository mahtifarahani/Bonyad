import { useRef, useState } from 'react'
import { Button, buttonVariants } from '@bonyad/ui/button'
import { DirectionProvider } from '@bonyad/ui/direction'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import { LocaleProvider, useLocale } from '@bonyad/ui/locale'
import {
  IconArrowRight,
  IconBrandReact,
  IconChevronDown,
  IconCode,
  IconEye,
  IconLanguage,
  IconLayoutDashboard,
  IconPalette,
  IconPlugConnected,
  IconReceipt,
  IconSparkles,
  IconTextDirectionLtr,
  IconTextDirectionRtl,
} from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { DEMO_URL } from '../content/copy'
import { useI18n, useLoadedCopy } from '../i18n/context'
import { getLanguage, LANGUAGES, type LanguageCode } from '../i18n/languages'
import type { LandingCopy } from '../i18n/types'
import { SiteLink } from './SiteLink'
import { CopyButton } from './CopyButton'
import { DesignExample } from './DesignExample'
import { OrderForm } from './OrderForm'
import { Waves } from './Waves'

const tabs = [
  { id: 'order', icon: IconReceipt, files: ['OrderForm.tsx'] },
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

export function HeroShowcase() {
  const { copy } = useI18n()
  const { formatNumber } = useLocale()
  const { hero, nav } = copy

  const stats = [
    [counts.components, hero.stats.components, '/docs/ui/button'],
    [counts.fields, hero.stats.fields, '/docs/ravand/fields'],
    [counts.recipes, hero.stats.recipes, '/docs/recipes/setup'],
    [counts.servers, hero.stats.servers, '/docs/agents'],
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
            <SiteLink
              to="/docs/start"
              className={buttonVariants({ size: 'lg' })}
            >
              {nav.getStarted}
              <IconArrowRight
                className="rtl:rotate-180"
                data-icon="inline-end"
              />
            </SiteLink>
            {DEMO_URL && (
              <a
                href={DEMO_URL}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({ variant: 'outline', size: 'lg' })}
              >
                <IconLayoutDashboard data-icon="inline-start" />
                {hero.demoCta}
              </a>
            )}
            <a
              href="#agents"
              className={buttonVariants({ variant: 'outline', size: 'lg' })}
            >
              <IconSparkles data-icon="inline-start" />
              {hero.secondaryCta}
            </a>
          </div>
        </div>
        <Waves />
      </div>

      <div className="mx-auto max-w-6xl px-3 sm:px-6">
        <Playground />
        <div className="metrics grid grid-cols-2 gap-y-7 py-12 sm:grid-cols-4 sm:py-16">
          {stats.map(([count, label, to]) => (
            <SiteLink key={to} to={to} className="group px-2 text-center">
              <strong className="block text-4xl font-semibold tracking-tight transition-colors group-hover:text-primary sm:text-5xl">
                {formatNumber(count)}
              </strong>
              <span className="mt-2 inline-block text-sm text-muted-foreground group-hover:text-foreground">
                {label}
              </span>
            </SiteLink>
          ))}
        </div>
      </div>
    </section>
  )
}

function Playground() {
  const { code, language, copy } = useI18n()
  const { hero, nav } = copy
  const [tab, setTab] = useState<(typeof tabs)[number]>(tabs[0])
  const [fileIndex, setFileIndex] = useState(0)
  const [showCode, setShowCode] = useState(false)

  // Language and direction are independent controls inside the playground.
  const [override, setOverride] = useState<{
    base: LanguageCode
    code?: LanguageCode
    dir?: 'ltr' | 'rtl'
  }>({ base: code })

  const previewCode =
    override.base === code && override.code ? override.code : code
  const previewDir =
    override.base === code && override.dir ? override.dir : language.dir

  const previewLanguage = getLanguage(previewCode)
  const previewCopy = useLoadedCopy(previewCode)
  const file = tab.files[fileIndex]
  const source = useRef<HTMLDivElement>(null)

  return (
    <section id="showcase" className="playground" aria-label={nav.showcase}>
      <h2 className="sr-only">{nav.showcase}</h2>
      <div className="workbench overflow-clip rounded-xl border bg-card">
        <div className="workbench-bar flex flex-wrap items-center justify-between gap-2 border-b px-2 py-2.5 sm:px-4">
          <div className="examples flex flex-wrap items-center gap-1">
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

          <div className="flex flex-wrap items-center gap-2 max-lg:w-full max-lg:justify-between">
            <span className="hidden items-center gap-2 text-xs text-muted-foreground xl:inline-flex">
              <span className="size-1.5 rounded-full bg-primary ring-4 ring-primary/12" />
              {tab.id === 'mcp' ? hero.example : hero.preview}
            </span>

            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="lg:hidden"
              onClick={() => setShowCode(!showCode)}
            >
              {showCode ? <IconEye /> : <IconCode />}
              {showCode ? hero.preview : hero.code}
            </Button>

            <div className="flex flex-wrap items-center gap-1.5">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      aria-label={hero.playgroundControls.language}
                      className="gap-1 bg-background"
                    />
                  }
                >
                  <IconLanguage className="size-3.5" aria-hidden="true" />
                  <span lang={previewLanguage.locale}>
                    {previewLanguage.nativeName}
                  </span>
                  <IconChevronDown
                    className="size-3 opacity-60"
                    aria-hidden="true"
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-40">
                  <DropdownMenuRadioGroup
                    value={previewCode}
                    onValueChange={(value) => {
                      const nextCode = value as LanguageCode
                      setOverride((prev) => ({
                        base: code,
                        code: nextCode,
                        dir: prev.base === code ? prev.dir : undefined,
                      }))
                      setShowCode(false)
                    }}
                  >
                    {LANGUAGES.map((item) => (
                      <DropdownMenuRadioItem
                        key={item.code}
                        value={item.code}
                        lang={item.locale}
                        closeOnSelect
                      >
                        {item.nativeName}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>

              <fieldset
                dir="ltr"
                className="inline-flex rounded-md border bg-background p-0.5"
              >
                <legend className="sr-only">
                  {hero.playgroundControls.direction}
                </legend>
                {(['ltr', 'rtl'] as const).map((value) => (
                  <Button
                    key={value}
                    variant={value === previewDir ? 'secondary' : 'ghost'}
                    type="button"
                    size="xs"
                    aria-pressed={previewDir === value}
                    onClick={() => {
                      setOverride((prev) => ({
                        base: code,
                        code: prev.base === code ? prev.code : undefined,
                        dir: value,
                      }))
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
              </fieldset>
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
                label={hero.copyCode}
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
              lang={previewLanguage.locale}
              dir={previewDir}
              className="@container w-full max-w-md rounded-xl border bg-card p-4 shadow-lg sm:p-6"
            >
              <DirectionProvider direction={previewDir}>
                <LocaleProvider
                  locale={previewLanguage.locale}
                  currency={previewLanguage.currency}
                  strings={previewCopy.uiStrings}
                >
                  <div hidden={tab.id !== 'order'}>
                    <OrderForm labels={previewCopy.playground.orderForm} />
                  </div>
                  {tab.id === 'design' && (
                    <DesignExample labels={previewCopy.playground.design} />
                  )}
                  {tab.id === 'mcp' && (
                    <McpExample labels={previewCopy.playground.mcp} />
                  )}
                </LocaleProvider>
              </DirectionProvider>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function McpExample({ labels }: { labels: LandingCopy['playground']['mcp'] }) {
  const [ui, setUi] = useState(false)
  return (
    <div className="space-y-4">
      <h3 className="font-semibold">{labels.title}</h3>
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
        {ui ? labels.uiNote : labels.ravandNote}
      </p>
      <div
        dir="ltr"
        className="space-y-2 rounded-md bg-muted/60 p-4 font-mono text-xs leading-6 wrap-anywhere"
      >
        <p className="text-destructive">
          {ui ? '− @/components/ui/button' : '− modules/Orders/Page.tsx'}
        </p>
        <p className="text-primary">
          {ui ? '+ @bonyad/ui/button' : '+ modules/Orders/api.ts'}
        </p>
      </div>
      <SiteLink
        to="/docs/agents"
        className="inline-flex items-center gap-2 text-sm font-medium text-primary"
      >
        {labels.connect} <IconArrowRight size={16} className="rtl:rotate-180" />
      </SiteLink>
    </div>
  )
}
