import type { Locale } from '@/modules/Panel/i18n'

import { getReturnsMessages } from '../messages'

export function formatWaitDuration(
  createdAt: string,
  locale: Locale,
  formatNumber: (value: number) => string,
) {
  const t = getReturnsMessages(locale).queue
  const diffHours = Math.max(
    0,
    Math.floor((Date.now() - Date.parse(createdAt)) / 3_600_000),
  )
  const isOverdue = diffHours >= 24
  if (diffHours < 1) {
    return { label: t.waitedLessHour, isOverdue: false }
  }
  if (diffHours < 24) {
    return {
      label: t.waitedHours(formatNumber(diffHours)),
      isOverdue: false,
    }
  }
  const days = Math.floor(diffHours / 24)
  const hours = diffHours % 24
  return {
    label: t.waitedDaysHours(formatNumber(days), formatNumber(hours)),
    isOverdue,
  }
}
