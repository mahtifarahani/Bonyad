import { tableSearch } from '@bonyad/ravand/table'
import * as z from 'zod'

import { INVOICE_STATUS_LABELS } from './constants'

export const invoicesSearch = tableSearch({
  filters: {
    q: z.string().optional().meta({ label: 'جستجو', placeholder: 'نام مشتری' }),
    status: z
      .array(z.enum(['pending', 'paid']))
      .optional()
      .meta({ label: 'وضعیت', options: INVOICE_STATUS_LABELS }),
  },
  pageSize: 10,
})

export type InvoicesSearch = z.infer<typeof invoicesSearch>
