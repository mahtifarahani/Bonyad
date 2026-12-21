import type { Effort } from '../../shared/protocol'

import { modelLabel as sharedModelLabel } from '../../shared/model-label'
import { plainTitle } from '../../shared/plain-title'
import { faDate, faTime } from './fa'
import { localDayStart } from './session-time'

export const EFFORT_LABELS: Record<Effort, string> = {
  low: 'کم',
  medium: 'متوسط',
  high: 'زیاد',
  xhigh: 'خیلی زیاد',
  max: 'بیشینه',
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
  return plainTitle(s.title) || 'بی‌عنوان'
}
export function formatRunTime(at: number, o?: { compact?: boolean }): string {
  const now = Date.now()
  const today = localDayStart(now)
  const yesterday = localDayStart(now, 1)
  if (at >= today) return o?.compact ? faTime(at) : `امروز ${faTime(at)}`
  if (at >= yesterday) return o?.compact ? 'دیروز' : `دیروز ${faTime(at)}`
  return faDate(at)
}
export function stopReasonLabel(reason: string | null | undefined): string {
  return (
    (
      {
        end_turn: 'پایان عادی',
        cancelled: 'لغو شد',
        error: 'خطا',
        interrupted: 'قطع شد',
        'step limit': 'سقف گام‌ها',
        step_limit: 'سقف گام‌ها',
      } as Record<string, string>
    )[reason ?? ''] ?? 'نامشخص'
  )
}
