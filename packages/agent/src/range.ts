/** The periods a model can ask for. */
export const RANGES = [
  'today',
  'yesterday',
  'last7Days',
  'last30Days',
  'thisMonth',
  'lastMonth',
] as const

export type RangeName = (typeof RANGES)[number]

/** A period as the days it covers, both included. */
export type Range = {
  name: RangeName
  /** The first day, `yyyy-MM-dd`. */
  from: string
  /** The last day, `yyyy-MM-dd`. */
  to: string
}

const DAY = 86_400_000

const iso = (day: number) => new Date(day).toISOString().slice(0, 10)

/**
 * The days a period covers, in the calendar of the locale: `thisMonth` is a Jalali month in `fa-IR`
 * and a Gregorian one in `en-US`. Today is today in `timeZone`.
 */
export function resolveRange(
  name: RangeName,
  {
    dateLocale,
    timeZone,
    now = new Date(),
  }: { dateLocale: string; timeZone?: string; now?: Date },
): Range {
  // Days as UTC midnights, so that no clock change can move one.
  const today = Date.parse(
    new Intl.DateTimeFormat('en-CA-u-ca-gregory-nu-latn', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(now),
  )
  const calendar = new Intl.DateTimeFormat(
    new Intl.Locale(dateLocale, { numberingSystem: 'latn' }),
    { timeZone: 'UTC', day: 'numeric' },
  )
  const dayOfMonth = (day: number) =>
    Number(
      calendar.formatToParts(day).find((part) => part.type === 'day')?.value,
    )
  const monthStart = (day: number) => day - (dayOfMonth(day) - 1) * DAY

  const days = (from: number, to: number) => ({
    name,
    from: iso(from),
    to: iso(to),
  })
  switch (name) {
    case 'today':
      return days(today, today)
    case 'yesterday':
      return days(today - DAY, today - DAY)
    case 'last7Days':
      return days(today - 6 * DAY, today)
    case 'last30Days':
      return days(today - 29 * DAY, today)
    case 'thisMonth':
      return days(monthStart(today), today)
    case 'lastMonth': {
      const end = monthStart(today) - DAY
      return days(monthStart(end), end)
    }
  }
}
