import type { SessionSummary } from '../../shared/protocol'

export function sessionActivity(
  session: Pick<SessionSummary, 'lastRunAt' | 'createdAt'>,
): number {
  return session.lastRunAt ?? session.createdAt
}

export function bySessionActivity(
  a: SessionSummary,
  b: SessionSummary,
): number {
  return sessionActivity(b) - sessionActivity(a)
}

export function localDayStart(now: number, daysAgo = 0): number {
  const date = new Date(now)
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() - daysAgo)
  return date.getTime()
}
