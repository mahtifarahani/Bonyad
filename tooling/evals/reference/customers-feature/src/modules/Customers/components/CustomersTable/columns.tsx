import { createAppColumnHelper } from '@bonyad/ravand/table'

import {
  CUSTOMER_STATUS_LABELS,
  CUSTOMER_STATUS_VARIANTS,
} from '../../constants'
import type { Customer } from '../../types'

const col = createAppColumnHelper<Customer>()

export const customerColumns = col.columns([
  col.accessor('name', {
    header: ({ header }) => <header.DataTableColumnHeader title="نام" />,
    cell: ({ cell }) => <cell.TextCell />,
    meta: { label: 'نام' },
  }),
  col.accessor('status', {
    header: 'وضعیت',
    cell: ({ cell }) => (
      <cell.StatusCell
        labels={CUSTOMER_STATUS_LABELS}
        variants={CUSTOMER_STATUS_VARIANTS}
      />
    ),
  }),
  col.accessor('createdAt', {
    header: ({ header }) => <header.DataTableColumnHeader title="تاریخ ثبت" />,
    cell: ({ cell }) => <cell.DateCell />,
    meta: { label: 'تاریخ ثبت' },
  }),
])
