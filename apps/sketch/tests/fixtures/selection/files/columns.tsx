import type { NoteRow } from './mock-api'

import { createAppColumnHelper } from '@bonyad/ravand/table'
import { Badge } from '@bonyad/ui/badge'

const col = createAppColumnHelper<NoteRow>()

// prettier-ignore
export const columns = col.columns([
  col.accessor('name', {
    header: ({ header }) => <header.DataTableColumnHeader title="نام یادداشت" />,
    meta: { label: 'نام یادداشت' },
  }),
  col.accessor('status', {
    header: 'وضعیت', cell: ({ cell }) => <Badge variant="secondary">{cell.getValue()}</Badge>,
  }),
  col.accessor('createdAt', {
    header: ({ header }) => <header.DataTableColumnHeader title="تاریخ ثبت" />,
    meta: { label: 'تاریخ ثبت' },
  }),
])
