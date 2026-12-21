import { dateRange, tableSearch } from '@bonyad/ravand/table'
import * as z from 'zod'

export const LOG_LEVEL_LABELS = {
  info: 'اطلاع',
  warn: 'هشدار',
  error: 'خطا',
} as const

/** The logs list's URL: cursor paging (the API gives next / previous cursors) and a level filter. */
export const logsSearch = tableSearch({
  filters: {
    level: z
      .enum(['info', 'warn', 'error'])
      .optional()
      .meta({ label: 'سطح', options: LOG_LEVEL_LABELS }),
    createdAt: dateRange().optional().meta({ label: 'زمان ثبت' }),
  },
  pagination: 'cursor',
  pageSize: 20,
})

export const LOG_LEVEL_LABELS_BY_LOCALE = {
  fa: LOG_LEVEL_LABELS,
  en: { info: 'Info', warn: 'Warning', error: 'Error' },
} as const

export const logsSearchByLocale = {
  fa: logsSearch,
  en: tableSearch({
    filters: {
      level: z.enum(['info', 'warn', 'error']).optional().meta({
        label: 'Level',
        options: LOG_LEVEL_LABELS_BY_LOCALE.en,
      }),
      createdAt: dateRange().optional().meta({ label: 'Created at' }),
    },
    pagination: 'cursor',
    pageSize: 20,
  }),
}

export type LogsSearch = z.infer<typeof logsSearch>
