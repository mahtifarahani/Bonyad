import type { SessionSummary } from '../../shared/protocol'

import {
  bySessionActivity,
  localDayStart,
  sessionActivity,
} from './session-time'

type Group = {
  key: 'today' | 'yesterday' | 'week' | 'older'
  label: string
  items: SessionSummary[]
}
export function groupSessions(list: SessionSummary[], now: number): Group[] {
  const today = localDayStart(now)
  const groups: Group[] = [
    { key: 'today', label: 'امروز', items: [] },
    { key: 'yesterday', label: 'دیروز', items: [] },
    { key: 'week', label: 'هفتهٔ گذشته', items: [] },
    { key: 'older', label: 'قدیمی‌تر', items: [] },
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
