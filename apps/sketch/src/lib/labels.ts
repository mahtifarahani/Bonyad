import type { Effort } from '../../shared/protocol'

import { modelLabel as sharedModelLabel } from '../../shared/model-label'
import { plainTitle } from '../../shared/plain-title'
import { formatDate, formatTime } from './intl'
import { localDayStart } from './session-time'
import { tx } from '@/lib/i18n'

export const EFFORT_LABELS: Record<Effort, string> = {
  low: tx('کم', 'Low'),
  medium: tx('متوسط', 'Medium'),
  high: tx('زیاد', 'High'),
  xhigh: tx('خیلی زیاد', 'Very high'),
  max: tx('بیشینه', 'Max'),
}
export function effortLabel(e: Effort): string {
  return EFFORT_LABELS[e]
}
export function modelLabel(m: { id: string; label?: string } | string): string {
  return typeof m === 'string'
    ? sharedModelLabel(m)
    : (m.label ?? sharedModelLabel(m.id))
}
export function displayTitle(s: { title: string }): string {
  return plainTitle(s.title) || tx('بی‌عنوان', 'Untitled')
}
export function formatRunTime(at: number, o?: { compact?: boolean }): string {
  const now = Date.now()
  const today = localDayStart(now)
  const yesterday = localDayStart(now, 1)
  if (at >= today)
    return o?.compact
      ? formatTime(at)
      : `${tx('امروز', 'Today')} ${formatTime(at)}`
  if (at >= yesterday)
    return o?.compact
      ? tx('دیروز', 'Yesterday')
      : `${tx('دیروز', 'Yesterday')} ${formatTime(at)}`
  return formatDate(at)
}
export function stopReasonLabel(reason: string | null | undefined): string {
  return (
    (
      {
        end_turn: tx('پایان عادی', 'Finished'),
        cancelled: tx('لغو شد', 'Cancelled'),
        error: tx('خطا', 'Error'),
        interrupted: tx('قطع شد', 'Interrupted'),
        'step limit': tx('سقف گام‌ها', 'Step limit'),
        step_limit: tx('سقف گام‌ها', 'Step limit'),
      } as Record<string, string>
    )[reason ?? ''] ?? tx('نامشخص', 'Unknown')
  )
}
