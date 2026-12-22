import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from '@tanstack/react-router'

import { EmptyState } from '@/components/EmptyState/EmptyState'
import { Icon } from '@/components/Icon/Icon'
import { displayTitle, modelLabel } from '@/lib/labels'
import { metricsQuery } from '@/lib/queries'
import { useSessionList } from '@/lib/use-session-list'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@bonyad/ui/breadcrumb'
import { Button } from '@bonyad/ui/button'
import { Card, CardContent, CardHeader } from '@bonyad/ui/card'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@bonyad/ui/select'
import { Skeleton } from '@bonyad/ui/skeleton'

import MetricsDetail from './MetricsDetail'
import MetricsOverview, { KPI_GRID, ROW_GRID } from './MetricsOverview'
import MetricsTable from './MetricsTable'
import { kpiLabels, sessionSummary } from './summary'
import { tx } from '@/lib/i18n'

export default function MetricsPage() {
  const { id } = useParams({ strict: false })
  const navigate = useNavigate()
  const { all, status } = useSessionList()
  const heading = useRef<HTMLHeadingElement>(null)
  const [model, setModel] = useState('')
  const metrics = useQuery(metricsQuery(id))
  const data = metrics.data ?? null
  const error = metrics.isError
  useEffect(() => {
    heading.current?.focus()
  }, [id])
  const session = all.find((s) => s.id === id)
  const missing = !!id && error && status === 'ready' && !session
  const models = Array.isArray(data)
    ? [...new Set(data.map((s) => s.model))].sort((a, b) =>
        modelLabel(a).localeCompare(modelLabel(b)),
      )
    : []
  const shown = Array.isArray(data)
    ? data.filter((s) => !model || s.model === model)
    : []
  const pageTitle = id
    ? session
      ? displayTitle(session)
      : missing
        ? tx('پیدا نشد', 'Not found')
        : tx('بی‌عنوان', 'Untitled')
    : tx('معیارها', 'Metrics')
  const pageDescription = id
    ? missing
      ? undefined
      : tx(
          'جزئیات زمان‌بندی، نوبت‌ها، مصرف توکن و خطاهای این جلسه',
          'Timing, turns, token use and errors of this session',
        )
    : tx(
        'نمای کلی عملکرد، زمان ساخت پیش‌نمایش، مصرف توکن و وضعیت جلسه‌ها',
        'Overview of performance, preview build time, token use and session status',
      )

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto p-4 [scrollbar-gutter:stable] md:p-6">
        <section className="@container mx-auto flex w-full max-w-7xl flex-col gap-6">
          <header
            data-slot="page-header"
            className="flex flex-col gap-2 border-b border-border/70 pb-5"
          >
            {id && (
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink render={<Link to="/metrics" />}>
                      {tx('معیارها', 'Metrics')}
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="max-w-xs truncate">
                      {pageTitle}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            )}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <div className="min-w-0 flex-1 space-y-1">
                <h1
                  ref={heading}
                  tabIndex={-1}
                  dir="auto"
                  className="truncate text-xl font-bold tracking-tight text-foreground outline-none sm:text-2xl"
                >
                  {pageTitle}
                </h1>
                {pageDescription && (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {pageDescription}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {id ? (
                  missing ? null : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        navigate({ to: `/c/${encodeURIComponent(id)}` })
                      }
                    >
                      <Icon name="chat" size={14} />
                      {tx('باز کردن گفتگو', 'Open chat')}
                    </Button>
                  )
                ) : (
                  <Select
                    value={model}
                    onValueChange={(value) => setModel(value ?? '')}
                  >
                    <SelectTrigger
                      aria-label={tx('مدل', 'Model')}
                      className="w-[210px] bg-card"
                    >
                      <SelectValue>
                        {model
                          ? modelLabel(model)
                          : tx('همهٔ مدل‌ها', 'All models')}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="">
                          {tx('همهٔ مدل‌ها', 'All models')}
                        </SelectItem>
                        {models.map((m) => (
                          <SelectItem key={m} value={m}>
                            {modelLabel(m)}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>
          </header>

          {missing ? (
            <Card>
              <CardContent className="py-6">
                <EmptyState
                  title={tx('این جلسه پیدا نشد.', 'Session not found.')}
                  action={{
                    label: tx('بازگشت به معیارها', 'Back to metrics'),
                    variant: 'default',
                    onClick: () => navigate({ to: '/metrics' }),
                  }}
                />
              </CardContent>
            </Card>
          ) : error ? (
            <Card>
              <CardContent className="py-6">
                <EmptyState
                  icon="circle-alert"
                  tone="error"
                  title={
                    id
                      ? tx(
                          'دریافت جزئیات این جلسه انجام نشد.',
                          'Could not load this session’s details.',
                        )
                      : tx(
                          'دریافت معیارها انجام نشد.',
                          'Could not load the metrics.',
                        )
                  }
                  action={{
                    label: tx('تلاش دوباره', 'Try again'),
                    onClick: () => void metrics.refetch(),
                  }}
                  secondaryAction={
                    id
                      ? {
                          label: tx('بازگشت به معیارها', 'Back to metrics'),
                          onClick: () => navigate({ to: '/metrics' }),
                        }
                      : undefined
                  }
                />
              </CardContent>
            </Card>
          ) : !data ? (
            <div
              data-testid="metrics-skeleton"
              aria-busy="true"
              className="flex flex-col gap-6"
            >
              <span className="sr-only">
                {tx('در حال دریافت معیارها…', 'Loading metrics…')}
              </span>
              {id ? (
                <dl className="grid gap-3 @min-[480px]:grid-cols-2 @min-[780px]:grid-cols-3">
                  {sessionSummary.map(({ key, label }) => (
                    <Card
                      key={key}
                      size="sm"
                      className="min-w-0 gap-1.5 px-4 py-3.5"
                    >
                      <dt className="text-xs font-medium text-muted-foreground">
                        {label}
                      </dt>
                      <dd>
                        <Skeleton className="mt-1 h-5 w-3/5" />
                      </dd>
                    </Card>
                  ))}
                </dl>
              ) : (
                <>
                  <dl className={KPI_GRID}>
                    {Object.values(kpiLabels).map((label) => (
                      <Card
                        key={label}
                        size="sm"
                        className="min-w-0 gap-2 px-4 py-3.5"
                      >
                        <dt className="truncate text-xs font-medium text-muted-foreground">
                          {label}
                        </dt>
                        <dd>
                          <Skeleton className="mt-1 h-7 w-1/2" />
                        </dd>
                      </Card>
                    ))}
                  </dl>
                  <div className={ROW_GRID}>
                    {[0, 1].map((i) => (
                      <Card key={i}>
                        <CardHeader>
                          <Skeleton className="h-4 w-40" />
                        </CardHeader>
                        <CardContent>
                          <Skeleton className="h-[240px] w-full rounded-lg" />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  <Card className="gap-0 overflow-hidden py-0">
                    {sessionSummary.map((_, row) => (
                      <div
                        key={row}
                        className={`grid grid-cols-9 items-center gap-3 px-3 ${row === 0 ? 'h-10 border-b border-border bg-muted/40' : 'h-10 border-b border-border/70 last:border-0'}`}
                      >
                        {sessionSummary.map(({ key }) => (
                          <Skeleton key={key} className="h-3 w-3/5" />
                        ))}
                      </div>
                    ))}
                  </Card>
                </>
              )}
            </div>
          ) : Array.isArray(data) ? (
            <div className="flex flex-col gap-6">
              {data.length > 0 && shown.length > 0 && (
                <MetricsOverview sessions={shown} />
              )}
              <MetricsTable
                sessions={shown}
                showHeading={data.length > 0}
                emptyMessage={
                  data.length
                    ? tx('جلسه‌ای پیدا نشد.', 'No sessions found.')
                    : tx(
                        'هنوز جلسه‌ای ثبت نشده است.',
                        'No sessions recorded yet.',
                      )
                }
              />
            </div>
          ) : (
            <MetricsDetail session={data} />
          )}
        </section>
      </div>
    </div>
  )
}
