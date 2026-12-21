import type { SessionSummary } from '../../shared/protocol'

import { afterEach, expect, it, vi } from 'vitest'

import { groupSessions } from '../../src/lib/group-sessions'
import {
  bySessionActivity,
  localDayStart,
  sessionActivity,
} from '../../src/lib/session-time'

afterEach(() => vi.unstubAllEnvs())

const session = (
  id: string,
  createdAt: number,
  lastRunAt: number | null = null,
): SessionSummary => ({
  id,
  createdAt,
  lastRunAt,
  title: id,
  model: 'fake',
  approvedAt: null,
  running: false,
  turns: 1,
})
it('groups on local midnight boundaries, drops empty groups and sorts without mutation', () => {
  const now = new Date(2026, 10, 14, 12).getTime()
  const today = new Date(2026, 10, 14).getTime()
  const yesterday = new Date(2026, 10, 13).getTime()
  const week = new Date(2026, 10, 7).getTime()
  const list = [
    session('old', week - 1),
    session('week', week),
    session('yesterday', yesterday),
    session('today', today),
    session('recent', week, now),
    session('before-midnight', today - 1),
  ]
  const groups = groupSessions(list, now)
  expect(groups.map((g) => [g.key, g.label, g.items.map((s) => s.id)])).toEqual(
    [
      ['today', 'امروز', ['recent', 'today']],
      ['yesterday', 'دیروز', ['before-midnight', 'yesterday']],
      ['week', 'هفتهٔ گذشته', ['week']],
      ['older', 'قدیمی‌تر', ['old']],
    ],
  )
  expect(list[0].id).toBe('old')
  expect(groupSessions([], now)).toEqual([])
  expect(groupSessions([list[0]], now).map((g) => g.key)).toEqual(['older'])
})

it('orders by activity, falls back only for absent runs, and keeps equal timestamps stable', () => {
  const items = [
    session('fallback', 20),
    session('run', 1, 30),
    session('equal', 20),
  ]
  expect([...items].sort(bySessionActivity).map((s) => s.id)).toEqual([
    'run',
    'fallback',
    'equal',
  ])
  expect(sessionActivity(session('epoch', 20, 0))).toBe(0)
})

it('uses local calendar days across daylight-saving changes', () => {
  vi.stubEnv('TZ', 'America/New_York')
  for (const [month, day, hours] of [
    [2, 9, 23],
    [10, 2, 25],
  ]) {
    const now = new Date(2026, month, day, 12).getTime()
    const today = localDayStart(now)
    const yesterday = localDayStart(now, 1)
    expect(today).toBe(new Date(2026, month, day).getTime())
    expect(yesterday).toBe(new Date(2026, month, day - 1).getTime())
    expect(today - yesterday).toBe(hours * 60 * 60 * 1000)
  }
})
