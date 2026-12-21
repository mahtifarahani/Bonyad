import type { SessionMetrics } from '../../shared/protocol.ts'
import type { SortKey, totals } from './format'

import { modelLabel } from '@/lib/labels'

import { date, formatCostLocal, formatClock, number } from './format'
import { tx } from '@/lib/i18n'

type SummaryEntry = {
  key: string
  label: string
  sort: SortKey | null
  value: (session: SessionMetrics, total: ReturnType<typeof totals>) => string
}

export const sessionSummary: SummaryEntry[] = [
  {
    key: 'createdAt',
    label: tx('زمان ایجاد', 'Created'),
    sort: 'createdAt',
    value: (s) => date(s.createdAt),
  },
  {
    key: 'model',
    label: tx('مدل', 'Model'),
    sort: 'model',
    value: (s) => modelLabel(s.model),
  },
  {
    key: 'turns',
    label: tx('نوبت‌ها', 'Turns'),
    sort: 'turns',
    value: (s) => number(s.turns.length),
  },
  {
    key: 'userMessages',
    label: tx('پیام‌های کاربر', 'User messages'),
    sort: 'userMessages',
    value: (s) => number(s.userMessages),
  },
  {
    key: 'timeToFirstPreviewMs',
    label: tx('زمان تا اولین پیش‌نمایش سالم', 'Time to first healthy preview'),
    sort: 'timeToFirstPreviewMs',
    value: (s) => formatClock(s.timeToFirstPreviewMs),
  },
  {
    key: 'tokens',
    label: tx('توکن ورودی/خروجی', 'Input/output tokens'),
    sort: null,
    value: (_, t) => `${number(t.inputTokens)} / ${number(t.outputTokens)}`,
  },
  {
    key: 'cost',
    label: tx('هزینه', 'Cost'),
    sort: 'cost',
    value: (_, t) => formatCostLocal(t.cost),
  },
  {
    key: 'errorsCleared',
    label: tx('خطاهای رفع‌شده', 'Errors fixed'),
    sort: null,
    value: (s) => number(s.errorsCleared),
  },
  {
    key: 'approvedAt',
    label: tx('تأیید', 'Approve'),
    sort: null,
    value: (s) => date(s.approvedAt),
  },
]

export const kpiLabels = {
  ttfp: tx('اولین پیش‌نمایش سالم', 'First healthy preview'),
  messages: tx('پیام تا تأیید', 'Messages to approval'),
  approval: tx('نرخ تأیید', 'Approval rate'),
  tokens: tx('توکن ورودی', 'Input tokens'),
  cost: tx('هزینه', 'Cost'),
}
