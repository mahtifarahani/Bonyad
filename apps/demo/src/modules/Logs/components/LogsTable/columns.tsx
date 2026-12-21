import { createAppColumnHelper } from '@bonyad/ravand/table'

import type { LogEntry } from '@/mocks/db'

import { LOG_LEVEL_LABELS } from '../../schemas'

const col = createAppColumnHelper<LogEntry>()

export const logColumns = col.columns([
  col.accessor('id', {
    header: 'شناسه',
    cell: ({ cell }) => <cell.NumberCell />,
  }),
  col.accessor('level', {
    header: 'سطح',
    cell: ({ cell }) => (
      <cell.StatusCell
        labels={LOG_LEVEL_LABELS}
        variants={{ info: 'outline', warn: 'secondary', error: 'destructive' }}
      />
    ),
    meta: { card: 'badge' },
  }),
  col.accessor('message', {
    header: 'پیام',
    cell: ({ cell }) => <cell.TextCell />,
    meta: { card: 'title' },
  }),
  col.accessor('createdAt', {
    header: 'زمان',
    cell: ({ cell }) => <cell.DateCell withTime />,
  }),
])
