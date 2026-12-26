import { useState } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Badge } from '@bonyad/ui/badge'
import { buttonVariants } from '@bonyad/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@bonyad/ui/card'
import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider, useLocale } from '@bonyad/ui/locale'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@bonyad/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@bonyad/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@bonyad/ui/toggle-group'
import {
  IconArrowRight,
  IconBrandGithub,
  IconBrowserCheck,
  IconFlask,
  IconTrophy,
} from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import {
  Fill,
  NameList,
  StackBars,
  useBenchmarkFormat,
  Versus,
} from './components/BenchmarkParts'
import { CopyButton } from './components/CopyButton'
import { CtaFooter } from './components/CtaFooter'
import { Navbar } from './components/Navbar'
import { Waves } from './components/Waves'
import {
  benchmark,
  BENCHMARK_SOURCE,
  compare,
  duel,
  finishesMost,
  freeModels,
  headline,
  higherIsBetter,
  LOOK_METRICS,
  looksBest,
  METRICS,
  rowOf,
  shotOf,
  totalRuns,
  VIEWS,
  type Metric,
  type View,
} from './content/benchmark'
import { useI18n } from './i18n/context'
import { usePageHead } from './i18n/usePageHead'

const SECTION = 'mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24'
const LEAD =
  'mt-3 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base'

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
            <PromptSection />
            {benchmark.looks && <LooksSection looks={benchmark.looks} />}
            <CompareSection />
            <ModelsSection />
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
  const { copy } = useI18n()
  const { formatNumber } = useLocale()
  const { formatMetric, stackName } = useBenchmarkFormat()
  const t = copy.benchmark
  const title =
    t.headline[finishesMost('all') ? 'ahead' : looksBest ? 'looks' : 'neutral']
  const ownRuns = rowOf('bonyad', 'all', 'english')?.runs ?? 0

  return (
    <section id="top" className="border-b">
      <div className="intro">
        <div className="relative mx-auto max-w-4xl px-4 text-center">
          <p className="eyebrow">{t.badge}</p>
          <h1 className="headline">
            {title.main} <span className="block">{title.accent}</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-balance text-foreground/70 sm:text-lg">
            <Fill
              text={t.subtitle}
              values={{
                models: (
                  <NameList names={benchmark.models.map(({ name }) => name)} />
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
          <div className="hero-actions mt-7 flex flex-wrap items-center justify-center gap-3">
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
        <Waves />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pb-14 sm:px-6 sm:pb-20">
        <h2 className="mb-4 text-lg font-semibold">{t.tilesTitle}</h2>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {headline.map((item) => {
            const { metric, own, rival } = item
            const { label } = t.metrics[metric]
            return (
              <li key={metric}>
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      {label}
                      {item.model !== 'all' && (
                        <bdi className="block text-xs">
                          {
                            benchmark.models.find(({ id }) => id === item.model)
                              ?.name
                          }
                        </bdi>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grow">
                    <p className="text-2xl font-semibold tracking-tight sm:text-4xl xl:text-5xl">
                      {formatMetric(metric, own.value!)}
                    </p>
                    <p className="text-sm font-medium">
                      <Versus duel={item} />
                    </p>
                    <div className="mt-auto pt-3 max-sm:hidden">
                      <StackBars
                        metric={metric}
                        entries={[own, rival].map((entry) => ({
                          ...entry,
                          mark: undefined,
                        }))}
                        label={label}
                      />
                    </div>
                  </CardContent>
                </Card>
              </li>
            )
          })}
        </ul>
        <p className="mt-5 max-w-3xl text-sm leading-relaxed text-pretty text-muted-foreground">
          <Fill text={t.tilesNote} values={{ runs: formatNumber(ownRuns) }} />{' '}
          <FreeNote />
        </p>
      </div>
    </section>
  )
}

function FreeNote() {
  const t = useI18n().copy.benchmark
  if (freeModels.length === 0) return null
  return (
    <Fill
      text={t.freeNote}
      values={{ models: <NameList names={freeModels.map((m) => m.name)} /> }}
    />
  )
}

function PromptSection() {
  const { copy } = useI18n()
  const { formatNumber } = useLocale()
  const t = copy.benchmark

  return (
    <section className="border-b bg-muted/30">
      <div className={SECTION}>
        <h2 className="section-title">{t.prompt.title}</h2>
        <p className={LEAD}>{t.prompt.subtitle}</p>
        <Tabs defaultValue={benchmark.tasks[0]?.id} className="mt-8 gap-4">
          <TabsList aria-label={t.prompt.choose}>
            {benchmark.tasks.map(({ id }) => (
              <TabsTrigger key={id} value={id}>
                {t.tasks[id]}
              </TabsTrigger>
            ))}
          </TabsList>
          {benchmark.tasks.map(({ id, prompt, words, checks }) => {
            const text = /\p{Script=Arabic}/u.test(prompt)
              ? { lang: 'fa', dir: 'rtl' }
              : { lang: 'en', dir: 'ltr' }
            return (
              <TabsContent
                key={id}
                value={id}
                className="grid items-start gap-4 lg:grid-cols-2"
              >
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-3">
                    <CardTitle>
                      <Fill
                        text={t.prompt.words}
                        values={{ count: formatNumber(words) }}
                      />
                    </CardTitle>
                    <CopyButton label={t.prompt.copy} getText={() => prompt} />
                  </CardHeader>
                  <CardContent>
                    <p
                      {...text}
                      className="text-start text-lg leading-relaxed text-pretty sm:text-xl sm:leading-relaxed"
                    >
                      {prompt}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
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
                  <CardContent>
                    <ul
                      {...text}
                      className="list-disc space-y-2 ps-5 text-start text-sm leading-relaxed marker:text-muted-foreground"
                    >
                      {checks.map((check) => (
                        <li key={check.id}>{check.label}</li>
                      ))}
                    </ul>
                    <p className="border-t pt-3 text-xs leading-relaxed text-muted-foreground">
                      {t.prompt.checksNote}
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>
            )
          })}
        </Tabs>
      </div>
    </section>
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
  const { copy } = useI18n()
  const { formatNumber } = useLocale()
  const { stackName } = useBenchmarkFormat()
  const t = copy.benchmark
  const [task, setTask] = useState(benchmark.tasks[0]!.id)
  const [view, setView] = useState<View>('list')

  return (
    <section id="looks" className="scroll-mt-20 border-b">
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
        <div className="mt-8 flex flex-wrap gap-x-10 gap-y-5">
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
        <ul
          className={cn(
            'mt-6 grid gap-4 sm:gap-6',
            view === 'phone' ? 'grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-2',
          )}
        >
          {benchmark.stacks.map(({ id }) => {
            const shot = shotOf(task, id, view)
            const [width, height] =
              view === 'phone' ? [780, 1688] : [1600, 1000]
            return (
              <li key={id}>
                <p
                  className={cn(
                    'mb-2 text-sm font-medium',
                    id === 'bonyad' && 'text-primary',
                  )}
                >
                  <bdi>{stackName(id)}</bdi>
                </p>
                {shot ? (
                  <a
                    href={shot}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      'block overflow-hidden rounded-xl border bg-card outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                      id === 'bonyad' && 'border-primary',
                    )}
                  >
                    <img
                      src={shot}
                      width={width}
                      height={height}
                      loading="lazy"
                      alt={`${stackName(id)}: ${t.tasks[task]}, ${t.looks.views[view]}`}
                      className="h-auto w-full"
                    />
                  </a>
                ) : (
                  <p
                    className="flex items-center justify-center rounded-xl border border-dashed p-4 text-center text-sm text-muted-foreground"
                    style={{ aspectRatio: `${width} / ${height}` }}
                  >
                    {t.looks.missing}
                  </p>
                )}
              </li>
            )
          })}
        </ul>

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {LOOK_METRICS.map((metric) => (
            <Card key={metric}>
              <CardHeader>
                <CardTitle>{t.metrics[metric].label}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {t.metrics[metric].hint}{' '}
                  {higherIsBetter(metric)
                    ? t.longerIsBetter
                    : t.shorterIsBetter}
                </p>
              </CardHeader>
              <CardContent className="grow justify-end">
                <StackBars
                  metric={metric}
                  entries={compare(metric, 'all', 'english')}
                  label={t.metrics[metric].label}
                />
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="mt-5 max-w-3xl text-sm leading-relaxed text-pretty text-muted-foreground">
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

function CompareSection() {
  const { copy } = useI18n()
  const { formatNumber } = useLocale()
  const { formatEntry, stackName } = useBenchmarkFormat()
  const t = copy.benchmark
  const [metric, setMetric] = useState<Metric>('finished')
  const [model, setModel] = useState('all')
  const models = [
    { value: 'all', label: t.compare.allModels },
    ...benchmark.models.map(({ id, name }) => ({ value: id, label: name })),
  ]
  const modelName = models.find(({ value }) => value === model)!.label
  const measures = METRICS.map((id) => ({
    id,
    entries: compare(id, model, 'english'),
  })).filter(({ entries }) => entries.some(({ value }) => value !== null))
  const won = measures.filter(({ entries }) =>
    entries.some(({ stack, mark }) => stack === 'bonyad' && mark === 'best'),
  ).length

  return (
    <section id="compare" className="scroll-mt-20 border-b">
      <div className={SECTION}>
        <h2 className="section-title">{t.compare.title}</h2>
        <p className={LEAD}>{t.compare.subtitle}</p>
        <div className="mt-8 grid gap-6 lg:grid-cols-[18rem_1fr] lg:gap-10">
          <div className="space-y-6">
            <Switch
              label={t.compare.metric}
              value={metric}
              onValueChange={setMetric}
              options={METRICS.map((value) => ({
                value,
                label: t.metrics[value].label,
              }))}
            />
            <Switch
              label={t.compare.model}
              value={model}
              onValueChange={setModel}
              options={models}
            />
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                {t.metrics[metric].label}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                <Fill
                  text={t.metrics[metric].hint}
                  values={{ max: formatNumber(benchmark.maxPrompts) }}
                />{' '}
                {higherIsBetter(metric) ? t.longerIsBetter : t.shorterIsBetter}
              </p>
            </CardHeader>
            <CardContent>
              <StackBars
                large
                metric={metric}
                entries={compare(metric, model, 'english')}
                label={t.metrics[metric].label}
              />
            </CardContent>
          </Card>
        </div>

        <output className="mt-10 mb-3 block text-base font-medium">
          <Fill
            text={t.compare.score}
            values={{
              won: formatNumber(won),
              total: formatNumber(measures.length),
              model: modelName,
            }}
          />
        </output>
        <Card className="overflow-hidden py-0">
          <Table>
            <TableCaption className="sr-only">
              <Fill text={t.compare.table} values={{ model: modelName }} />
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col" className="ps-5">
                  {t.compare.metric}
                </TableHead>
                {benchmark.stacks.map(({ id }) => (
                  <TableHead
                    key={id}
                    scope="col"
                    className={cn(id === 'bonyad' && 'text-primary')}
                  >
                    <bdi>{stackName(id)}</bdi>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {METRICS.map((id) => (
                <TableRow key={id}>
                  <TableHead scope="row" className="ps-5">
                    {t.metrics[id].label}
                  </TableHead>
                  {compare(id, model, 'english').map((entry) => (
                    <TableCell
                      key={entry.stack}
                      className={cn(
                        'tabular-nums',
                        entry.stack === 'bonyad' && 'bg-primary/5',
                        entry.mark && 'font-semibold',
                      )}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {formatEntry(id, entry)}
                        {entry.mark && (
                          <>
                            <IconTrophy
                              aria-hidden
                              className="size-4 text-muted-foreground"
                            />
                            <span className="sr-only">
                              {entry.mark === 'tied'
                                ? t.tied
                                : t.metrics[id].best}
                            </span>
                          </>
                        )}
                      </span>
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </section>
  )
}

function ModelsSection() {
  const { copy } = useI18n()
  const { formatMetric } = useBenchmarkFormat()
  const t = copy.benchmark
  const everyModel = benchmark.models.every(({ id }) => finishesMost(id))

  return (
    <section className="border-b bg-muted/30">
      <div className={SECTION}>
        <h2 className="section-title">
          {everyModel ? t.models.titleAhead : t.models.title}
        </h2>
        <p className={LEAD}>{t.models.subtitle}</p>
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {benchmark.models.map(({ id, name }) => (
            <Card key={id}>
              <CardHeader>
                <CardTitle className="text-lg">
                  <bdi>{name}</bdi>
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {t.metrics.finished.label}
                </p>
              </CardHeader>
              <CardContent className="grow justify-between gap-6">
                <StackBars
                  metric="finished"
                  entries={compare('finished', id, 'english')}
                  label={t.metrics.finished.label}
                />
                <div>
                  <h3 className="border-t pt-4 text-sm font-semibold">
                    {t.models.onBonyad}
                  </h3>
                  <dl className="mt-3 space-y-3 text-sm">
                    {(['prompts', 'seconds', 'costUsd'] as const).map(
                      (metric) => {
                        const found = duel(metric, id, 'english')
                        const [own] = compare(metric, id, 'english').filter(
                          ({ stack }) => stack === 'bonyad',
                        )
                        return (
                          <div
                            key={metric}
                            className="flex items-start justify-between gap-3"
                          >
                            <dt className="text-muted-foreground">
                              {t.metrics[metric].label}
                            </dt>
                            <dd className="text-end">
                              <span className="font-semibold tabular-nums">
                                {own?.value != null
                                  ? formatMetric(metric, own.value)
                                  : own?.row?.runs
                                    ? t.noPrice
                                    : t.noRuns}
                              </span>
                              {found && (
                                <span className="block text-xs text-muted-foreground">
                                  <Versus duel={found} />
                                </span>
                              )}
                            </dd>
                          </div>
                        )
                      },
                    )}
                  </dl>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

function PersianSection() {
  const t = useI18n().copy.benchmark

  return (
    <section className="border-b">
      <div className={SECTION}>
        <p className="kicker mb-4">{t.persian.kicker}</p>
        <h2 className="section-title">{t.persian.title}</h2>
        <p className={LEAD}>{t.persian.body}</p>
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
        <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {t.method.items.map(({ title, body }) => (
            <div key={title} className="border-t pt-4">
              <dt className="font-semibold">
                <Fill
                  text={title}
                  values={{ max: formatNumber(benchmark.maxPrompts) }}
                />
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-pretty text-muted-foreground">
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

        <div className="mt-12 flex flex-col items-start gap-5 rounded-xl border bg-card p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-2xl text-sm leading-relaxed text-pretty sm:text-base">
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
