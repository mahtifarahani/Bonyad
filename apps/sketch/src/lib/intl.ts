import { INTL_LOCALE, IS_FA, tx } from './i18n'

// Numbers, times and durations in the interface language (Persian digits and calendar in Persian).

export function formatNumber(n: number, maxFractionDigits?: number): string {
  return new Intl.NumberFormat(INTL_LOCALE, {
    maximumFractionDigits: maxFractionDigits,
  }).format(n)
}

export function formatDuration(ms: number | null): string {
  if (ms === null) return '—'
  const seconds = ms / 1000
  const s = tx('ث', 's')
  return seconds >= 60
    ? `${formatNumber(Math.floor(seconds / 60), 1)} ${tx('د', 'm')} ${formatNumber(seconds % 60, 1)} ${s}`
    : `${formatNumber(seconds, 1)} ${s}`
}

export function formatTime(ms: number): string {
  return new Intl.DateTimeFormat(INTL_LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(ms)
}

export function formatDate(ms: number): string {
  const year = new Intl.DateTimeFormat(INTL_LOCALE, { year: 'numeric' })
  return new Intl.DateTimeFormat(INTL_LOCALE, {
    day: 'numeric',
    month: IS_FA ? 'long' : 'short',
    ...(year.format(ms) === year.format(Date.now()) ? {} : { year: 'numeric' }),
  }).format(ms)
}

function unit(n: number, fa: string, en: string): string {
  return IS_FA
    ? `${formatNumber(n)} ${fa}`
    : `${formatNumber(n)} ${en}${n === 1 ? '' : 's'}`
}

export function formatLongDuration(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const and = tx(' و ', ' ')
  if (hours)
    return `${unit(hours, 'ساعت', 'hour')}${minutes % 60 ? and + unit(minutes % 60, 'دقیقه', 'minute') : ''}`
  if (minutes)
    return `${unit(minutes, 'دقیقه', 'minute')}${seconds % 60 ? and + unit(seconds % 60, 'ثانیه', 'second') : ''}`
  return unit(seconds, 'ثانیه', 'second')
}
