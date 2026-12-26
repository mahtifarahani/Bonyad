import { dateRange, tableSearch } from '@bonyad/ravand/table'
import * as z from 'zod'

import type { Locale } from '@/modules/Panel/i18n'

import {
  LOG_LEVEL_LABELS,
  LOG_LEVEL_LABELS_BY_LOCALE,
  LOG_LEVELS,
  LOG_SOURCE_LABELS_BY_LOCALE,
  LOG_SOURCES,
} from './constants'
import { getLogsMessages } from './messages'

export { LOG_LEVEL_LABELS, LOG_LEVEL_LABELS_BY_LOCALE }

const createLogsSearch = (locale: Locale) => {
  const t = getLogsMessages(locale).filters
  return tableSearch({
    filters: {
      q: z
        .string()
        .optional()
        .meta({ label: t.search, placeholder: t.searchPlaceholder }),
      level: z.enum(LOG_LEVELS).optional().meta({
        label: t.level,
        options: LOG_LEVEL_LABELS_BY_LOCALE[locale],
      }),
      source: z.array(z.enum(LOG_SOURCES)).optional().meta({
        label: t.source,
        options: LOG_SOURCE_LABELS_BY_LOCALE[locale],
      }),
      createdAt: dateRange().optional().meta({ label: t.createdAt }),
    },
    pagination: 'cursor',
    pageSize: 20,
  }).extend({
    /** Open event ID in the detail sheet, preserved in the URL. */
    event: z.coerce.number().int().positive().optional(),
  })
}

/** The logs list's URL contract: cursor paging, filters, and optional open event id. */
export const logsSearch = createLogsSearch('fa')

export const logsSearchByLocale: Record<Locale, typeof logsSearch> = {
  fa: logsSearch,
  en: createLogsSearch('en'),
}

export type LogsSearch = z.infer<typeof logsSearch>
