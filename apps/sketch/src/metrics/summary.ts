import type { SessionMetrics } from '../../shared/protocol.ts'
import type { SortKey, totals } from './format'

import { modelLabel } from '@/lib/labels'

import { date, faCost, formatClock, number } from './format'

type SummaryEntry = {
  key: string
  label: string
  sort: SortKey | null
  value: (session: SessionMetrics, total: ReturnType<typeof totals>) => string
}

export const sessionSummary: SummaryEntry[] = [
  {
    key: 'createdAt',
    label: 'زمان ایجاد',
    sort: 'createdAt',
    value: (s) => date(s.createdAt),
  },
  {
    key: 'model',
    label: 'مدل',
    sort: 'model',
    value: (s) => modelLabel(s.model),
  },
  {
    key: 'turns',
    label: 'نوبت‌ها',
    sort: 'turns',
    value: (s) => number(s.turns.length),
  },
  {
    key: 'userMessages',
    label: 'پیام‌های کاربر',
    sort: 'userMessages',
    value: (s) => number(s.userMessages),
  },
  {
    key: 'timeToFirstPreviewMs',
    label: 'زمان تا اولین پیش‌نمایش سالم',
    sort: 'timeToFirstPreviewMs',
    value: (s) => formatClock(s.timeToFirstPreviewMs),
  },
  {
    key: 'tokens',
    label: 'توکن ورودی/خروجی',
    sort: null,
    value: (_, t) => `${number(t.inputTokens)} / ${number(t.outputTokens)}`,
  },
  {
    key: 'cost',
    label: 'هزینه',
    sort: 'cost',
    value: (_, t) => faCost(t.cost),
  },
  {
    key: 'errorsCleared',
    label: 'خطاهای رفع‌شده',
    sort: null,
    value: (s) => number(s.errorsCleared),
  },
  {
    key: 'approvedAt',
    label: 'تأیید',
    sort: null,
    value: (s) => date(s.approvedAt),
  },
]

export const kpiLabels = {
  ttfp: 'اولین پیش‌نمایش سالم',
  messages: 'پیام تا تأیید',
  approval: 'نرخ تأیید',
  tokens: 'توکن ورودی',
  cost: 'هزینه',
}
