import { useEffect, useRef, useState } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Badge } from '@bonyad/ui/badge'
import { buttonVariants } from '@bonyad/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@bonyad/ui/card'
import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider, useLocale } from '@bonyad/ui/locale'
import { ToggleGroup, ToggleGroupItem } from '@bonyad/ui/toggle-group'
import {
  IconArrowRight,
  IconArrowsHorizontal,
  IconExternalLink,
  IconCheck,
  IconBrandGithub,
  IconBrowserCheck,
  IconFlask,
  IconDeviceMobile,
  IconSparkles,
  IconCircleCheck,
  IconPalette,
  IconPointerFilled,
  IconPlayerPause,
  IconPlayerPlay,
} from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import {
  Fill,
  NameList,
  StackBars,
  useBenchmarkFormat,
} from './components/BenchmarkParts'
import { CopyButton } from './components/CopyButton'
import { CtaFooter } from './components/CtaFooter'
import { Navbar } from './components/Navbar'
import {
  benchmark,
  BENCHMARK_SOURCE,
  compare,
  finishesMost,
  higherIsBetter,
  looksBest,
  rowOf,
  valueOf,
  shotOf,
  totalRuns,
  VIEWS,
  type Metric,
  type View,
} from './content/benchmark'
import { useI18n } from './i18n/context'
import { usePageHead } from './i18n/usePageHead'

const highlights = [
  { metric: 'bestLooking', Icon: IconPalette },
  { metric: 'fitsPhone', Icon: IconDeviceMobile },
  { metric: 'firstScore', Icon: IconSparkles },
  { metric: 'finished', Icon: IconCircleCheck },
] as const

const SECTION = 'mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24'
const LEAD = 'mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base'

/** /benchmark: the same prompts on Bonyad and on other stacks, as `benchmark.json` has it. */
export function BenchmarkPage() {
  const { language, copy } = useI18n()
  usePageHead(copy.meta.benchmarkTitle, copy.meta.benchmarkDescription)

  return (
    <DirectionProvider direction={language.dir}>
      <LocaleProvider
        locale={language.locale}
        currency={language.currency}
        strings={copy.uiStrings}
      >
        <div className="min-h-screen bg-background text-foreground">
          <Navbar />
          <main>
            {benchmark.sample && <SampleNotice />}
            <Hero />
            <CompareSection />
            {benchmark.looks && <LooksSection looks={benchmark.looks} />}
            <PersianSection />
            <MethodSection />
            <CtaFooter />
          </main>
        </div>
      </LocaleProvider>
    </DirectionProvider>
  )
}

function SampleNotice() {
  const t = useI18n().copy.benchmark
  return (
    <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
      <Alert color="warning">
        <IconFlask />
        <AlertTitle>{t.sampleTitle}</AlertTitle>
        <AlertDescription>{t.sampleBody}</AlertDescription>
      </Alert>
    </div>
  )
}

function Hero() {
  const { copy, code } = useI18n()
  const { formatNumber } = useLocale()
  const { formatMetric, stackName } = useBenchmarkFormat()
  const t = copy.benchmark
  const title =
    t.headline[finishesMost('all') ? 'ahead' : looksBest ? 'looks' : 'neutral']
  const row = rowOf('bonyad', 'all', 'english')
  const task = code === 'fa' ? 'persian' : 'customers'

  return (
    <section
      id="top"
      className="border-b bg-linear-to-b from-primary/5 to-background"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-[2fr_3fr]">
          <div>
            <p className="kicker mb-4">{t.badge}</p>
            <h1 className="mt-5 text-4xl font-bold leading-tight sm:text-5xl lg:leading-[1.3]">
              {title.main}{' '}
              <span className="block text-primary">{title.accent}</span>
            </h1>
            <p className="mt-5 text-base leading-loose text-muted-foreground">
              <Fill
                text={t.subtitle}
                values={{
                  votes: formatNumber(benchmark.looks?.votes ?? 0),
                  judges: <NameList names={benchmark.looks?.judges ?? []} />,
                  models: (
                    <NameList
                      names={benchmark.models.map(({ name }) => name)}
                    />
                  ),
                  rivals: (
                    <NameList
                      names={benchmark.stacks
                        .filter(({ id }) => id !== 'bonyad')
                        .map(({ id }) => stackName(id))}
                    />
                  ),
                }}
              />
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a href="#compare" className={buttonVariants({ size: 'lg' })}>
                {t.seeResults}
              </a>
              <a
                href="#method"
                className={buttonVariants({ variant: 'outline', size: 'lg' })}
              >
                {t.seeMethod}
              </a>
            </div>
          </div>
          <PanelPreview task={task} />
        </div>
        <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border shadow-sm lg:grid-cols-4">
          {highlights.map(({ metric, Icon }) => {
            const value = valueOf(row, metric)
            return (
              <div
                key={metric}
                className="flex flex-col gap-3 bg-card p-4 sm:p-6"
              >
                <dt className="flex items-center gap-2 text-sm font-medium">
                  <Icon aria-hidden className="size-5 shrink-0 text-primary" />
                  {t.metrics[metric].label}
                </dt>
                <dd className="mt-auto text-3xl font-bold tabular-nums sm:text-4xl">
                  {value == null ? '–' : formatMetric(metric, value)}
                </dd>
              </div>
            )
          })}
        </dl>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          <Fill
            text={t.tilesNote}
            values={{ runs: formatNumber(row?.runs ?? 0) }}
          />
        </p>
      </div>
    </section>
  )
}

function PanelPreview({ task }: { task: 'persian' | 'customers' }) {
  const { copy } = useI18n()
  const t = copy.benchmark
  const [paused, setPaused] = useState(false)
  const desktop = shotOf(task, 'bonyad', 'list')
  const form = shotOf(task, 'bonyad', 'second')
  const phone = shotOf(task, 'bonyad', 'phone')
  if (!desktop) return null
  return (
    <div
      className="panel-preview relative rounded-2xl bg-primary/10 p-2 pb-10 ring-1 ring-primary/15 sm:p-4 sm:pb-12"
      data-paused={paused}
      data-animated={!!form}
    >
      <a
        href="#looks"
        className="relative block rounded-xl"
        dir={task === 'persian' ? 'rtl' : 'ltr'}
      >
        <div className="relative overflow-hidden rounded-xl border shadow-lg">
          <img
            width="1600"
            height="1000"
            src={desktop}
            alt={t.tasks[task]}
            className="block w-full"
          />
          {form && (
            <>
              <img
                width="1600"
                height="1000"
                src={form}
                alt=""
                className="preview-form absolute inset-0 w-full opacity-0"
              />
              <div
                aria-hidden
                className="preview-pointer absolute inset-0 opacity-0"
              >
                <IconPointerFilled className="absolute start-[7%] top-[13%] size-5 text-primary drop-shadow-md [stroke:white] sm:size-7 rtl:-scale-x-100" />
              </div>
            </>
          )}
        </div>
        {phone && (
          <img
            width="780"
            height="1688"
            src={phone}
            alt={t.looks.views.phone}
            className="preview-device absolute end-[2%] -bottom-6 w-[27%] rounded-[12%/6%] border-4 border-foreground/90 bg-card shadow-xl"
          />
        )}
      </a>
      {form && (
        <button
          type="button"
          className="absolute start-3 bottom-1 grid size-8 place-items-center rounded-full border bg-card text-foreground shadow-sm hover:text-primary motion-reduce:hidden sm:start-5 sm:bottom-1.5 sm:size-9"
          aria-label={
            paused ? copy.common.playAnimation : copy.common.pauseAnimation
          }
          onClick={() => setPaused(!paused)}
        >
          {paused ? (
            <IconPlayerPlay size={16} />
          ) : (
            <IconPlayerPause size={16} />
          )}
        </button>
      )}
    </div>
  )
}

function PromptDetails({ task }: { task: (typeof benchmark.tasks)[number] }) {
  const t = useI18n().copy.benchmark
  const { formatNumber, locale } = useLocale()
  const { checks } = task
  const translation = t.taskText[task.id]
  const prompt = translation?.prompt ?? task.prompt
  const words = !translation
    ? task.words
    : locale.startsWith('zh')
      ? Array.from(
          new Intl.Segmenter(locale, { granularity: 'word' }).segment(prompt),
        ).filter((part) => part.isWordLike).length
      : prompt.trim().split(/\s+/u).length
  return (
    <details className="mt-6 rounded-xl border bg-muted/30 p-4 sm:p-6">
      <summary className="cursor-pointer font-semibold">
        {t.prompt.title} · {t.tasks[task.id]}
      </summary>
      <div className="mt-5 grid gap-4 lg:grid-cols-[2fr_3fr]">
        <Card>
          <CardHeader className="flex min-h-9 items-center justify-between gap-3">
            <CardTitle className="text-base">
              <Fill
                text={t.prompt.words}
                values={{ count: formatNumber(words) }}
              />
            </CardTitle>
            <CopyButton label={t.prompt.copy} getText={() => prompt} />
          </CardHeader>
          <CardContent className="flex grow flex-col gap-4 text-base leading-7">
            <p className="text-start">{prompt}</p>
            <p className="mt-auto border-t pt-3 text-sm leading-relaxed text-muted-foreground">
              {t.prompt.subtitle}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex min-h-9 items-center">
            <CardTitle className="flex items-center gap-2 text-base">
              <IconBrowserCheck
                className="size-5 shrink-0 text-primary"
                aria-hidden
              />
              <span>
                <Fill
                  text={t.prompt.checksTitle}
                  values={{ count: formatNumber(checks.length) }}
                />
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex grow flex-col gap-4 text-base leading-7">
            <ul className="list-disc ps-5 text-start marker:text-muted-foreground">
              {checks.map((check) => (
                <li key={check.id}>
                  {translation?.checks[check.id] ??
                    t.taskText.common[check.id] ??
                    check.label}
                </li>
              ))}
            </ul>
            <p className="mt-auto border-t pt-3 text-sm leading-relaxed text-muted-foreground">
              {t.prompt.checksNote}
            </p>
          </CardContent>
        </Card>
      </div>
    </details>
  )
}

/** One choice out of a few that wraps on a phone. Pressing the current one keeps it. */
function Switch<Value extends string>({
  label,
  value,
  onValueChange,
  options,
}: {
  label: string
  value: Value
  onValueChange: (value: Value) => void
  options: { value: Value; label: string }[]
}) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium" aria-hidden>
        {label}
      </p>
      <ToggleGroup
        aria-label={label}
        variant="outline"
        size="sm"
        className="w-full flex-wrap"
        value={[value]}
        onValueChange={(next) => {
          if (next[0]) onValueChange(next[0] as Value)
        }}
      >
        {options.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            className="aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary"
          >
            <bdi>{option.label}</bdi>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

/** What each stack's panel looks like, in pictures and in the numbers that can be put on a look. */
function LooksSection({
  looks,
}: {
  looks: NonNullable<typeof benchmark.looks>
}) {
  const { copy, code } = useI18n()
  const { formatNumber } = useLocale()
  const { stackName } = useBenchmarkFormat()
  const t = copy.benchmark
  const [task, setTask] = useState<(typeof benchmark.tasks)[number]['id']>(
    code === 'fa' ? 'persian' : benchmark.tasks[0]!.id,
  )
  const [view, setView] = useState<View>('list')

  const rivals = benchmark.stacks.filter(({ id }) => id !== 'bonyad')
  const [rival, setRival] = useState(rivals[0]!.id)
  const [split, setSplit] = useState(57)
  const phone = view === 'phone'
  const pair = ['bonyad', rival] as const
  const label = [stackName('bonyad'), stackName(rival)].join(' / ')
  const percent = formatNumber(split / 100, { style: 'percent' })
  return (
    <section id="looks" className="scroll-mt-20 border-b bg-muted/30">
      <div className={SECTION}>
        <h2 className="section-title">
          {looksBest ? t.looks.titleAhead : t.looks.title}
        </h2>
        <p className={LEAD}>
          <Fill
            text={t.looks.subtitle}
            values={{
              model: benchmark.models.find(({ id }) => id === looks.model)
                ?.name,
            }}
          />
        </p>
        <div className="mt-8 flex flex-wrap justify-between gap-x-10 gap-y-5">
          <Switch
            label={t.prompt.choose}
            value={task}
            onValueChange={setTask}
            options={benchmark.tasks.map(({ id }) => ({
              value: id,
              label: t.tasks[id],
            }))}
          />
          <Switch
            label={t.looks.view}
            value={view}
            onValueChange={setView}
            options={VIEWS.map((id) => ({
              value: id,
              label: t.looks.views[id],
            }))}
          />
        </div>
        <div className="mt-6 grid items-center gap-5 lg:grid-cols-[minmax(0,1fr)_13rem] lg:gap-8">
          <div className="order-last min-w-0 lg:order-first">
            <div className="overflow-hidden rounded-2xl border bg-card shadow-xl shadow-primary/10">
              <div className="flex items-center justify-between gap-3 border-b px-4 py-3 text-sm font-semibold sm:px-6 sm:text-base">
                {pair.map((id) => (
                  <a
                    key={id}
                    href={shotOf(task, id, view)}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      'flex items-center gap-2 hover:underline',
                      id === 'bonyad' ? 'text-primary' : 'flex-row-reverse',
                    )}
                  >
                    <span
                      className={cn(
                        'size-2 shrink-0 rounded-full',
                        id === 'bonyad' ? 'bg-primary' : 'bg-muted-foreground',
                      )}
                    />
                    <bdi>{stackName(id)}</bdi>
                    <IconExternalLink aria-hidden className="size-4 shrink-0" />
                  </a>
                ))}
              </div>
              <div
                className={cn(
                  phone &&
                    'bg-linear-to-br from-primary/10 via-background to-secondary/15 py-5',
                )}
              >
                <div
                  key={task + view + rival}
                  className={cn(
                    'benchmark-split relative isolate mx-auto overflow-hidden select-none focus-within:ring-4 focus-within:ring-primary focus-within:ring-inset',
                    phone
                      ? 'aspect-[780/1688] w-full max-w-72 rounded-3xl border-4 border-foreground/80 shadow-xl'
                      : 'aspect-[8/5]',
                  )}
                >
                  {pair.map((id) => {
                    const src = shotOf(task, id, view)
                    return (
                      <div
                        key={id}
                        className="absolute inset-y-0 start-0 -z-10 overflow-hidden bg-card"
                        style={
                          id === 'bonyad'
                            ? { width: split + '%', zIndex: -1 }
                            : { width: '100%', zIndex: -2 }
                        }
                      >
                        {src ? (
                          <img
                            src={src}
                            alt={
                              stackName(id) +
                              ' · ' +
                              t.tasks[task] +
                              ' · ' +
                              t.looks.views[view]
                            }
                            loading="lazy"
                            className="absolute start-0 h-full w-[100cqw] max-w-none"
                          />
                        ) : (
                          <p className="p-4">{t.looks.missing}</p>
                        )}
                      </div>
                    )
                  })}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 flex w-0 items-center justify-center"
                    style={{ insetInlineStart: split + '%' }}
                  >
                    <div className="absolute inset-y-0 w-0.5 bg-primary shadow-[0_0_0_1px_white]" />
                    <div className="relative grid size-10 shrink-0 place-items-center rounded-full border-2 border-white bg-primary text-primary-foreground shadow-lg sm:size-12">
                      <IconArrowsHorizontal />
                    </div>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={split}
                    onChange={(e) => setSplit(e.currentTarget.valueAsNumber)}
                    aria-label={t.looks.drag + ' · ' + label}
                    aria-valuetext={copy.brand + ' ' + percent}
                    className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y appearance-none opacity-0"
                  />
                </div>
              </div>
              <p className="flex items-center justify-center gap-2 border-t px-3 py-3 text-center text-sm font-medium">
                <IconArrowsHorizontal
                  aria-hidden
                  className="size-5 shrink-0 text-primary"
                />
                {t.looks.drag}
              </p>
            </div>
          </div>
          <div>
            <p className="mb-3 font-semibold">{t.looks.against}</p>
            <div className="grid grid-cols-3 gap-2 lg:grid-cols-1 lg:gap-4">
              {rivals.map(({ id }) => {
                const src = shotOf(task, id, view)
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={id === rival}
                    onClick={() => {
                      setRival(id)
                      setSplit(57)
                    }}
                    className="group relative flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card text-start shadow-sm transition hover:border-primary/60 aria-pressed:border-primary aria-pressed:ring-2 aria-pressed:ring-primary/20"
                  >
                    {src && (
                      <img
                        alt=""
                        loading="lazy"
                        className="aspect-[2/1] w-full border-b object-cover object-top motion-safe:transition-transform motion-safe:group-hover:scale-105"
                        src={src}
                      />
                    )}
                    <span className="flex w-full grow items-center justify-between gap-1 px-2 py-2 text-xs font-semibold group-aria-pressed:text-primary lg:px-3 lg:text-sm">
                      <bdi>{stackName(id)}</bdi>
                      {id === rival && (
                        <IconCheck
                          aria-hidden
                          className="hidden size-4 lg:block"
                        />
                      )}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <PromptDetails
          task={benchmark.tasks.find((item) => item.id === task)!}
        />
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
          <Fill
            text={t.looks.note}
            values={{
              votes: formatNumber(looks.votes),
              judges: <NameList names={looks.judges} />,
            }}
          />
        </p>
      </div>
    </section>
  )
}

/** Count up once the comparison is visible. Keep the final result in prerendered HTML. */
function ScoreRing({ score }: { score: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(1)
  const { formatNumber } = useLocale()
  useEffect(() => {
    const node = ref.current
    if (
      !node ||
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    let frame = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      function tick(now: number) {
        const elapsed = Math.min(1, Math.max(0, (now - start) / 900))
        setProgress(1 - (1 - elapsed) ** 3)
        if (elapsed < 1) frame = requestAnimationFrame(tick)
      }
      tick(start)
    })
    observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <div
      ref={ref}
      aria-hidden
      className="relative grid size-32 shrink-0 place-items-center sm:size-40"
    >
      <svg
        viewBox="0 0 120 120"
        className="absolute inset-0 size-full -rotate-90 fill-none stroke-current"
        strokeWidth="8"
      >
        <circle cx="60" cy="60" r="54" opacity=".18" />
        <circle
          cx="60"
          cy="60"
          r="54"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={1 - score * progress}
          strokeLinecap="round"
        />
      </svg>
      <span className="text-3xl font-bold tabular-nums sm:text-4xl">
        {formatNumber(score * progress, { style: 'percent' })}
      </span>
    </div>
  )
}

function CompareSection() {
  const { copy } = useI18n()
  const { formatNumber } = useLocale()
  const t = copy.benchmark
  const [metric, setMetric] = useState<Metric>('firstScore')
  const [model, setModel] = useState('all')
  const models = [
    { value: 'all', label: t.compare.allModels },
    ...benchmark.models.map(({ id, name }) => ({ value: id, label: name })),
  ]
  const entries = compare(metric, model, 'english')
  const score = entries.find((entry) => entry.stack === 'bonyad')?.value
  return (
    <section id="compare" className="scroll-mt-20 border-b">
      <div className={SECTION}>
        <h2 className="section-title">{t.compare.title}</h2>
        <p className={LEAD}>{t.compare.subtitle}</p>
        <ToggleGroup
          aria-label={t.compare.metric}
          className="mt-8 grid w-full grid-cols-2 items-stretch gap-3 lg:grid-cols-4"
          value={[metric]}
          onValueChange={(values) => {
            const next = highlights.find((item) => item.metric === values[0])
            if (next) setMetric(next.metric)
          }}
        >
          {highlights.map(({ metric: id, Icon }) => (
            <ToggleGroupItem
              key={id}
              value={id}
              className="h-auto min-h-16 flex-col gap-2 rounded-xl border bg-card px-2 py-3 text-center text-sm font-semibold whitespace-normal shadow-xs transition-colors hover:border-primary/50 aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary sm:flex-row sm:gap-3 sm:text-base"
            >
              <Icon aria-hidden className="size-5! shrink-0" />
              {t.metrics[id].label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <div className="mt-5 overflow-hidden rounded-3xl border bg-card shadow-lg shadow-primary/5">
          <div className="grid lg:grid-cols-[2fr_3fr]">
            <div className="relative isolate flex flex-col items-center justify-center gap-4 overflow-hidden bg-primary px-6 py-8 text-center text-primary-foreground sm:px-10">
              <div
                aria-hidden
                className="absolute inset-0 -z-10 bg-[radial-gradient(currentColor_1px,transparent_1px)] bg-size-[14px_14px] opacity-15 mask-radial-from-0% mask-radial-to-90% mask-radial-at-top"
              />
              <p className="text-lg font-bold">{copy.brand}</p>
              {score != null && (
                <ScoreRing key={metric + model} score={score} />
              )}
              <div aria-live="polite" aria-atomic="true">
                <h3 className="text-xl font-bold sm:text-2xl">
                  {t.metrics[metric].label}
                </h3>
                <span className="sr-only">
                  {score != null && formatNumber(score, { style: 'percent' })}
                </span>
                <p className="mx-auto mt-2 text-sm leading-relaxed">
                  <Fill
                    text={t.metrics[metric].hint}
                    values={{ max: formatNumber(benchmark.maxPrompts) }}
                  />
                </p>
              </div>
            </div>
            <div className="flex min-w-0 flex-col justify-center p-5 sm:p-8">
              <StackBars
                large
                metric={metric}
                entries={entries}
                label={t.metrics[metric].label}
              />
            </div>
          </div>
          <div className="border-t bg-muted/25 px-5 py-5 sm:px-8">
            <Switch
              label={t.compare.model}
              value={model}
              onValueChange={setModel}
              options={models}
            />
          </div>
        </div>
      </div>
    </section>
  )
}

function PersianSection() {
  const row = rowOf('bonyad', 'all', 'persian')
  const { formatNumber } = useLocale()
  const t = useI18n().copy.benchmark

  return (
    <section className="border-b">
      <div className={SECTION}>
        <p className="kicker mb-4">{t.persian.kicker}</p>
        <h2 className="section-title">{t.persian.title}</h2>
        <p className={LEAD}>
          <Fill
            text={t.persian.body}
            values={{
              first: formatNumber(row?.firstPrompt ?? 0),
              runs: formatNumber(row?.runs ?? 0),
            }}
          />
        </p>
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {(['finished', 'firstScore', 'seconds'] as const).map((metric) => (
            <Card key={metric}>
              <CardHeader>
                <CardTitle>{t.metrics[metric].label}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {higherIsBetter(metric)
                    ? t.longerIsBetter
                    : t.shorterIsBetter}
                </p>
              </CardHeader>
              <CardContent>
                <StackBars
                  metric={metric}
                  entries={compare(metric, 'all', 'persian')}
                  label={t.metrics[metric].label}
                />
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="mt-5 text-sm text-muted-foreground">{t.persian.note}</p>
      </div>
    </section>
  )
}

function MethodSection() {
  const { copy } = useI18n()
  const { formatNumber, formatDate } = useLocale()
  const { stackName } = useBenchmarkFormat()
  const t = copy.benchmark

  return (
    <section id="method" className="scroll-mt-20 border-b bg-muted/30">
      <div className={SECTION}>
        <h2 className="section-title">{t.method.title}</h2>
        <p className={LEAD}>
          <Fill
            text={t.method.subtitle}
            values={{
              runs: formatNumber(totalRuns),
              date: formatDate(benchmark.date),
            }}
          />
        </p>
        <details className="mt-6 rounded-xl border bg-card p-5">
          <summary className="cursor-pointer font-semibold">
            {t.seeMethod}
          </summary>
          <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {t.method.items.map(({ title, body }) => (
              <div key={title} className="border-t pt-4">
                <dt className="font-semibold">
                  <Fill
                    text={title}
                    values={{ max: formatNumber(benchmark.maxPrompts) }}
                  />
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  <Fill
                    text={body}
                    values={{ max: formatNumber(benchmark.maxPrompts) }}
                  />
                </dd>
              </div>
            ))}
          </dl>

          <h3 className="mt-12 font-semibold">{t.method.versions}</h3>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {benchmark.stacks.map(({ id, versions }) => (
              <div key={id}>
                <dt className="text-sm font-medium">
                  <bdi>{stackName(id)}</bdi>
                </dt>
                <dd className="mt-2 flex flex-wrap gap-1.5">
                  {Object.entries(versions).map(([name, version]) => (
                    <Badge
                      key={name}
                      variant="outline"
                      dir="ltr"
                      className="max-w-full font-mono text-[11px]"
                    >
                      {name} {version}
                    </Badge>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </details>{' '}
        <div className="mt-6 flex flex-col items-start gap-5 rounded-xl border bg-card p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-sm leading-relaxed sm:text-base">
            {t.method.authors}
          </p>
          <a
            href={BENCHMARK_SOURCE}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({
              variant: 'outline',
              className: 'shrink-0',
            })}
          >
            <IconBrandGithub data-icon="inline-start" />
            {t.method.source}
            <IconArrowRight className="rtl:rotate-180" data-icon="inline-end" />
          </a>
        </div>
      </div>
    </section>
  )
}
