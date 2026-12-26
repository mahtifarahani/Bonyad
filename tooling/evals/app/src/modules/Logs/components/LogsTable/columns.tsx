import { createAppColumnHelper } from '@bonyad/ravand/table'

import type { LogEntry } from '@/mocks/db'
import type { Locale } from '@/modules/Panel/i18n'

import { LOG_LEVEL_LABELS_BY_LOCALE } from '../../schemas'

const col = createAppColumnHelper<LogEntry>()

const messages = {
  fa: {
    id: 'شناسه',
    level: 'سطح',
    source: 'منبع',
    message: 'پیام',
    time: 'زمان',
    sources: {
      orders: 'سفارش‌ها',
      auth: 'احراز هویت',
      payments: 'پرداخت‌ها',
      inventory: 'موجودی',
      system: 'سیستم',
    },
  },
  en: {
    id: 'ID',
    level: 'Level',
    source: 'Source',
    message: 'Message',
    time: 'Time',
    sources: {
      orders: 'Orders',
      auth: 'Authentication',
      payments: 'Payments',
      inventory: 'Inventory',
      system: 'System',
    },
  },
}

export function getLogColumns(locale: Locale) {
  const t = messages[locale]

  return col.columns([
    col.accessor('id', {
      header: t.id,
      cell: ({ cell }) => <cell.NumberCell />,
    }),
    col.accessor('level', {
      header: t.level,
      cell: ({ cell }) => (
        <cell.StatusCell
          labels={LOG_LEVEL_LABELS_BY_LOCALE[locale]}
          variants={{
            info: 'outline',
            warn: 'secondary',
            error: 'destructive',
          }}
        />
      ),
      meta: { card: 'badge' },
    }),
    col.accessor((log) => t.sources[log.source], {
      id: 'source',
      header: t.source,
      cell: ({ cell }) => <cell.TextCell />,
    }),
    col.accessor((log) => (locale === 'en' ? log.messageEn : log.message), {
      id: 'message',
      header: t.message,
      cell: ({ cell }) => <cell.TextCell />,
      meta: { card: 'title' },
    }),
    col.accessor('createdAt', {
      header: t.time,
      cell: ({ cell }) => <cell.DateCell withTime />,
    }),
  ])
}

export const logColumns = getLogColumns('fa')
