import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from '@tanstack/react-router'

import { metricsQuery } from '@/lib/queries'
import { displayTitle, modelLabel } from '@/lib/labels'
import { useSessionList } from '@/lib/use-session-list'
import { Button } from '@bonyad/ui/button'
import { EmptyState } from '@/components/EmptyState/EmptyState'
import { Icon } from '@/components/Icon/Icon'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@bonyad/ui/select'
import { Skeleton } from '@bonyad/ui/skeleton'

import MetricsDetail from './MetricsDetail'
import MetricsOverview, { KPI_GRID, ROW_GRID } from './MetricsOverview'
import MetricsTable from './MetricsTable'
import { kpiLabels, sessionSummary } from './summary'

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
  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-6">
        {id && (
          <>
            <Link
              to="/metrics"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              معیارها
            </Link>
            <Icon
              name="chevron-start"
              size={12}
              className="shrink-0 text-muted-foreground"
            />
          </>
        )}
        <h1
          ref={heading}
          tabIndex={-1}
          dir="rtl"
          className="min-w-0 truncate text-sm font-medium text-foreground outline-none"
        >
          {id
            ? session
              ? displayTitle(session)
              : missing
                ? 'پیدا نشد'
                : 'بی‌عنوان'
            : 'معیارها'}
        </h1>
        <div className="ms-auto shrink-0">
          {id ? (
            missing ? null : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate({ to: `/c/${encodeURIComponent(id)}` })}
              >
                باز کردن گفتگو
              </Button>
            )
          ) : (
            <Select
              value={model}
              onValueChange={(value) => setModel(value ?? '')}
            >
              <SelectTrigger aria-label="مدل" className="w-[200px]">
                <SelectValue>
                  {model ? modelLabel(model) : 'همهٔ مدل‌ها'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">همهٔ مدل‌ها</SelectItem>
                {models.map((m) => (
                  <SelectItem key={m} value={m}>
                    {modelLabel(m)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto p-6">
        {missing ? (
          <div className="flex min-h-full items-center justify-center">
            <EmptyState
              title="این جلسه پیدا نشد."
              action={{
                label: 'بازگشت به معیارها',
                variant: 'default',
                onClick: () => navigate({ to: '/metrics' }),
              }}
            />
          </div>
        ) : error ? (
          <EmptyState
            icon="circle-alert"
            tone="error"
            title={
              id
                ? 'دریافت جزئیات این جلسه انجام نشد.'
                : 'دریافت معیارها انجام نشد.'
            }
            action={{
              label: 'تلاش دوباره',
              onClick: () => void metrics.refetch(),
            }}
            secondaryAction={
              id
                ? {
                    label: 'بازگشت به معیارها',
                    onClick: () => navigate({ to: '/metrics' }),
                  }
                : undefined
            }
          />
        ) : !data ? (
          <div
            data-testid="metrics-skeleton"
            aria-busy="true"
            className="@container"
          >
            <span className="sr-only">در حال دریافت معیارها…</span>
            {id ? (
              <div className="overflow-hidden rounded-lg border border-border">
                <dl className="grid grid-cols-3">
                  {sessionSummary.map(({ key, label }, index) => (
                    <div
                      key={key}
                      className={`px-4 py-3 ${index % 3 !== 2 ? 'border-e border-border' : ''} ${index < sessionSummary.length - 3 ? 'border-b border-border' : ''}`}
                    >
                      <dt className="text-xs text-muted-foreground">{label}</dt>
                      <dd className="mt-1">
                        <Skeleton className="h-4 w-3/5" />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : (
              <>
                <dl className={KPI_GRID}>
                  {Object.values(kpiLabels).map((label) => (
                    <div
                      key={label}
                      className="min-w-0 bg-background px-4 py-3"
                    >
                      <dt className="truncate text-xs text-muted-foreground">
                        {label}
                      </dt>
                      <dd>
                        <Skeleton className="mt-2 h-5 w-1/2" />
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className={`mt-6 ${ROW_GRID}`}>
                  {[0, 1].map((i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-border p-4"
                    >
                      <Skeleton className="h-3.5 w-40" />
                      <Skeleton className="mt-4 h-[240px] w-full" />
                    </div>
                  ))}
                </div>
                <div className="mt-8 overflow-hidden rounded-lg border border-border">
                  {sessionSummary.map((_, row) => (
                    <div
                      key={row}
                      className={`grid grid-cols-9 items-center gap-3 px-3 ${row === 0 ? 'h-9 border-b border-input' : 'h-10 border-b border-border last:border-0'}`}
                    >
                      {sessionSummary.map(({ key }) => (
                        <Skeleton key={key} className="h-3 w-3/5" />
                      ))}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        ) : Array.isArray(data) ? (
          <div className="@container">
            {data.length > 0 && shown.length > 0 && (
              <MetricsOverview sessions={shown} />
            )}
            {data.length > 0 && (
              <h2 className="mt-8 mb-3 text-sm font-semibold text-foreground">
                همهٔ جلسه‌ها
              </h2>
            )}
            <MetricsTable
              sessions={shown}
              emptyMessage={
                data.length ? 'جلسه‌ای پیدا نشد.' : 'هنوز جلسه‌ای ثبت نشده است.'
              }
            />
          </div>
        ) : (
          <MetricsDetail session={data} />
        )}
      </div>
    </div>
  )
}
