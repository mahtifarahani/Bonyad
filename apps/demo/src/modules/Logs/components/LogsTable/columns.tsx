import {
  actionsColumn,
  createAppColumnHelper,
  RowAction,
} from '@bonyad/ravand/table'
import { Truncate } from '@bonyad/ui/truncate'
import { IconEye } from '@tabler/icons-react'
import { Link } from '@tanstack/react-router'

import type { Locale } from '@/modules/Panel/i18n'

import {
  LOG_LEVEL_COLORS,
  LOG_LEVEL_LABELS_BY_LOCALE,
  LOG_SOURCE_LABELS_BY_LOCALE,
} from '../../constants'
import { getLogsMessages } from '../../messages'
import type { LogRecord } from '../../types'

const col = createAppColumnHelper<LogRecord>()

export function getLogColumns(locale: Locale) {
  const t = getLogsMessages(locale).columns
  const sources = LOG_SOURCE_LABELS_BY_LOCALE[locale]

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
          colors={LOG_LEVEL_COLORS}
        />
      ),
      meta: { card: 'badge' },
    }),
    col.accessor((log) => sources[log.source], {
      id: 'source',
      header: t.source,
      cell: ({ cell }) => <cell.TextCell />,
      meta: { card: 'subtitle' },
    }),
    col.accessor((log) => (locale === 'en' ? log.messageEn : log.message), {
      id: 'message',
      header: t.message,
      cell: ({ row, getValue }) => (
        <Link
          to="/logs"
          search={(prev) => ({ ...prev, event: row.original.id })}
          replace
          className="block max-w-md font-medium text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:underline focus-visible:outline-none"
        >
          <Truncate>{getValue()}</Truncate>
        </Link>
      ),
      meta: { card: 'title' },
    }),
    col.accessor((log) => (locale === 'en' ? log.actorEn : log.actor), {
      id: 'actor',
      header: t.actor,
      cell: ({ cell }) => <cell.TextCell truncate="max-w-36" />,
    }),
    col.accessor('createdAt', {
      header: t.time,
      cell: ({ cell }) => <cell.DateCell withTime />,
    }),
    actionsColumn<LogRecord>(
      (log) => (
        <RowAction
          label={t.viewDetails(log.id)}
          render={
            <Link
              to="/logs"
              search={(prev) => ({ ...prev, event: log.id })}
              replace
            />
          }
        >
          <IconEye />
        </RowAction>
      ),
      { label: t.actions },
    ),
  ])
}

export const logColumns = getLogColumns('fa')
