export function faNumber(n: number, maxFractionDigits?: number): string {
  return new Intl.NumberFormat('fa-IR', {
    maximumFractionDigits: maxFractionDigits,
  }).format(n)
}

export function formatDuration(ms: number | null): string {
  if (ms === null) return '—'
  const seconds = ms / 1000
  return seconds >= 60
    ? `${faNumber(Math.floor(seconds / 60), 1)} د ${faNumber(seconds % 60, 1)} ث`
    : `${faNumber(seconds, 1)} ث`
}

export function faTime(ms: number): string {
  return new Intl.DateTimeFormat('fa-IR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(ms)
}

export function faDate(ms: number): string {
  const year = new Intl.DateTimeFormat('fa-IR', { year: 'numeric' })
  return new Intl.DateTimeFormat('fa-IR', {
    day: 'numeric',
    month: 'long',
    ...(year.format(ms) === year.format(Date.now()) ? {} : { year: 'numeric' }),
  }).format(ms)
}

export function faDuration(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  if (hours)
    return `${faNumber(hours)} ساعت${minutes % 60 ? ` و ${faNumber(minutes % 60)} دقیقه` : ''}`
  if (minutes)
    return `${faNumber(minutes)} دقیقه${seconds % 60 ? ` و ${faNumber(seconds % 60)} ثانیه` : ''}`
  return `${faNumber(seconds)} ثانیه`
}
