import { createAppColumnHelper } from '@bonyad/ravand/table'

import { INVOICE_STATUS_LABELS, INVOICE_STATUS_VARIANTS } from '../../constants'
import type { Invoice } from '../../types'

const col = createAppColumnHelper<Invoice>()
export const invoiceColumns = col.columns([
  col.accessor('customer', {
    header: 'مشتری',
    cell: ({ cell }) => <cell.TextCell />,
  }),
  col.accessor('total', {
    header: 'مبلغ',
    cell: ({ cell }) => <cell.MoneyCell />,
  }),
  col.accessor('status', {
    header: 'وضعیت',
    cell: ({ cell }) => (
      <cell.StatusCell
        labels={INVOICE_STATUS_LABELS}
        variants={INVOICE_STATUS_VARIANTS}
      />
    ),
  }),
])
