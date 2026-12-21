import type { AnyFn } from '../mock-types.ts'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { toolMeta } from '../../src/chat/tool-meta'
import { api } from '../../src/lib/api'
import { formatDate, formatTime } from '../../src/lib/intl'
import {
  displayTitle,
  EFFORT_LABELS,
  effortLabel,
  formatRunTime,
  modelLabel,
} from '../../src/lib/labels'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})
describe('shell labels', () => {
  it('uses shared model labels and explicit labels', () => {
    expect(modelLabel({ id: 'fake-1' })).toBe('Fake 1')
    expect(modelLabel({ id: 'x', label: 'Nice' })).toBe('Nice')
    expect(modelLabel('fake-1')).toBe('Fake 1')
  })
  it('cleans titles and labels every effort', () => {
    expect(displayTitle({ title: '# **سلام** `x`' })).toBe('سلام x')
    expect(displayTitle({ title: '' })).toBe('بی‌عنوان')
    expect(Object.values(EFFORT_LABELS)).toEqual([
      'کم',
      'متوسط',
      'زیاد',
      'خیلی زیاد',
      'بیشینه',
    ])
    expect(effortLabel('high')).toBe('زیاد')
  })
  it('formats today, yesterday and dates', () => {
    const now = new Date(2026, 10, 14, 14, 32).getTime()
    vi.useFakeTimers()
    vi.setSystemTime(now)
    const yesterday = new Date(2026, 10, 13, 14, 32).getTime()
    const earlier = new Date(2026, 9, 10).getTime()
    expect(formatRunTime(now, { compact: true })).toBe(formatTime(now))
    expect(formatRunTime(now)).toBe(`امروز ${formatTime(now)}`)
    expect(formatRunTime(yesterday, { compact: true })).toBe('دیروز')
    expect(formatRunTime(yesterday)).toBe(`دیروز ${formatTime(yesterday)}`)
    expect(formatRunTime(earlier)).toBe(formatDate(earlier))
    expect(formatRunTime(new Date(2020, 1, 1).getTime())).toBe(
      formatDate(new Date(2020, 1, 1).getTime()),
    )
  })
  it('maps tools and unknown tools', () => {
    expect(toolMeta('ask_user')).toMatchObject({ icon: 'help', kind: 'ask' })
    expect(toolMeta('unknown')).toEqual({ icon: 'terminal', kind: 'other' })
    expect(toolMeta('toString')).toEqual({ icon: 'terminal', kind: 'other' })
  })
  it('preserves concrete send and approve responses', async () => {
    const fetch = vi.fn<AnyFn>()
    vi.stubGlobal('fetch', fetch)
    for (const steered of [false, true]) {
      fetch.mockResolvedValueOnce({
        ok: true,
        status: 202,
        json: async () => ({ turn: 3, steered }),
      })
      expect(await api.send('a/b', { text: 'request' })).toEqual({
        turn: 3,
        steered,
      })
      expect(fetch).toHaveBeenLastCalledWith(
        '/api/sessions/a%2Fb/messages',
        expect.objectContaining({ method: 'POST', body: '{"text":"request"}' }),
      )
    }
    fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ summaryPath: '/demo/summary.md' }),
    })
    expect(await api.approve('a/b')).toEqual({
      summaryPath: '/demo/summary.md',
    })
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/sessions/a%2Fb/approve',
      expect.objectContaining({ method: 'POST', body: '{}' }),
    )
  })
  it('uses the version, before and title routes', async () => {
    const fetch = vi
      .fn<AnyFn>()
      .mockResolvedValue({ ok: true, status: 200, json: async () => [] })
    vi.stubGlobal('fetch', fetch)
    await api.versions('a/b')
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/sessions/a%2Fb/versions',
      expect.objectContaining({ method: 'GET' }),
    )
    fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ turn: 2 }),
    })
    expect(await api.before('a/b', true, 2)).toEqual({ turn: 2 })
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/sessions/a%2Fb/before',
      expect.objectContaining({ method: 'POST', body: '{"on":true,"turn":2}' }),
    )
    fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ turn: null }),
    })
    expect(await api.before('a', false)).toEqual({ turn: null })
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/sessions/a/before',
      expect.objectContaining({ body: '{"on":false}' }),
    )
    await api.rename('a', null)
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/sessions/a/title',
      expect.objectContaining({ method: 'PUT', body: '{"title":null}' }),
    )
  })
})
