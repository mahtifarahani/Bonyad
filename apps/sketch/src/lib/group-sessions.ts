import type { SessionSummary } from '../../shared/protocol'

import {
  bySessionActivity,
  localDayStart,
  sessionActivity,
} from './session-time'
import { tx } from '@/lib/i18n'

type Group = {
  key: 'today' | 'yesterday' | 'week' | 'older'
  label: string
  items: SessionSummary[]
}
export function groupSessions(list: SessionSummary[], now: number): Group[] {
  const today = localDayStart(now)
  const groups: Group[] = [
    { key: 'today', label: tx('امروز', 'Today'), items: [] },
    { key: 'yesterday', label: tx('دیروز', 'Yesterday'), items: [] },
    { key: 'week', label: tx('هفتهٔ گذشته', 'Last 7 days'), items: [] },
    { key: 'older', label: tx('قدیمی‌تر', 'Older'), items: [] },
  ]
  const yesterday = localDayStart(now, 1),
    week = localDayStart(now, 7)
  for (const item of [...list].sort(bySessionActivity)) {
    const at = sessionActivity(item)
    groups[
      at >= today ? 0 : at >= yesterday ? 1 : at >= week ? 2 : 3
    ].items.push(item)
  }
  return groups.filter((g) => g.items.length > 0)
}
