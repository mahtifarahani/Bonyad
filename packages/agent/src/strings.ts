import type { RangeName } from './range'

/** The texts a view writes itself. Everything else comes from the app and the model. */
export type AgentStrings = Record<RangeName, string> & {
  'Nothing to show': string
  "Couldn't load this": string
  'You have no access to this': string
  'See all': string
  'than the period before': string
  Loading: string
}

export const enStrings: AgentStrings = {
  today: 'Today',
  yesterday: 'Yesterday',
  last7Days: 'Last 7 days',
  last30Days: 'Last 30 days',
  thisMonth: 'This month',
  lastMonth: 'Last month',
  'Nothing to show': 'Nothing to show',
  "Couldn't load this": "Couldn't load this",
  'You have no access to this': 'You have no access to this',
  'See all': 'See all',
  'than the period before': 'than the period before',
  Loading: 'Loading',
}

export const faStrings: AgentStrings = {
  today: 'امروز',
  yesterday: 'دیروز',
  last7Days: '۷ روز گذشته',
  last30Days: '۳۰ روز گذشته',
  thisMonth: 'این ماه',
  lastMonth: 'ماه گذشته',
  'Nothing to show': 'چیزی برای نمایش نیست',
  "Couldn't load this": 'این بخش بارگذاری نشد',
  'You have no access to this': 'به این بخش دسترسی ندارید',
  'See all': 'دیدن همه',
  'than the period before': 'نسبت به دوره‌ی قبل',
  Loading: 'در حال بارگذاری',
}
