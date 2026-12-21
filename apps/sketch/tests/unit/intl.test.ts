import { describe, expect, it } from 'vitest'

import {
  formatDate,
  formatLongDuration,
  formatNumber,
  formatTime,
} from '../../src/lib/intl'

describe('Persian formatting', () => {
  it.each([
    [13000, '۱۳ ثانیه'],
    [133000, '۲ دقیقه و ۱۳ ثانیه'],
    [120000, '۲ دقیقه'],
    [3900000, '۱ ساعت و ۵ دقیقه'],
    [3600000, '۱ ساعت'],
    [0, '۰ ثانیه'],
  ])('formats %i ms', (ms, expected) => {
    expect(formatLongDuration(ms)).toBe(expected)
  })
  it('formats numbers and fractional precision', () => {
    expect(formatNumber(1280)).toBe('۱٬۲۸۰')
    expect(formatNumber(1.234, 2)).toBe('۱٫۲۳')
  })
  it('uses local Persian time and omits only the current Persian year', () => {
    const now = Date.now()
    expect(formatTime(now)).toBe(
      new Intl.DateTimeFormat('fa-IR', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(now),
    )
    expect(formatDate(now)).toBe(
      new Intl.DateTimeFormat('fa-IR', {
        day: 'numeric',
        month: 'long',
      }).format(now),
    )
    const old = new Date(2020, 2, 1).getTime()
    expect(formatDate(old)).toBe(
      new Intl.DateTimeFormat('fa-IR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(old),
    )
  })
})
