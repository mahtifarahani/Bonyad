import * as z from 'zod'

import { createAppColumnHelper, selectColumn, tableSearch } from '../table'

export interface Row {
  id: string
  code: string
  customer: string
  status: 'pending' | 'paid'
  total: number
  createdAt: string
}

export const STATUS_LABELS = { pending: 'در انتظار', paid: 'پرداخت‌شده' }

/** 45 rows: ORD-1000 … ORD-1044, alternating status. */
export const rows: Row[] = Array.from({ length: 45 }, (_, i) => ({
  id: String(i + 1),
  code: `ORD-${1000 + i}`,
  customer: i % 3 === 0 ? 'علی رضایی' : 'مریم احمدی',
  status: i % 2 === 0 ? 'pending' : 'paid',
  total: (i + 1) * 10_000,
  createdAt: `2026-01-${String((i % 28) + 1).padStart(2, '0')}`,
}))

export const listSearch = tableSearch({
  filters: {
    q: z.string().optional().meta({ label: 'جستجو' }),
    status: z
      .enum(['pending', 'paid'])
      .optional()
      .meta({ label: 'وضعیت', options: STATUS_LABELS }),
  },
  sort: ['total'],
  defaultSort: '-total',
  pageSize: 20,
})

const col = createAppColumnHelper<Row>()

export const columns = col.columns([
  selectColumn<Row>(),
  col.accessor('code', { header: 'کد', cell: ({ cell }) => <cell.LtrCell /> }),
  col.accessor('customer', {
    header: 'مشتری',
    cell: ({ cell }) => <cell.TextCell />,
  }),
  col.accessor('status', {
    header: 'وضعیت',
    cell: ({ cell }) => (
      <cell.StatusCell
        labels={STATUS_LABELS}
        variants={{ paid: 'secondary' }}
      />
    ),
  }),
  col.accessor('total', {
    header: ({ header }) => <header.DataTableColumnHeader title="مبلغ" />,
    cell: ({ cell }) => <cell.MoneyCell />,
  }),
  col.accessor('createdAt', {
    header: 'تاریخ',
    cell: ({ cell }) => <cell.DateCell />,
  }),
])

/** The fake offset API: filters, sorts and pages `rows` like a server would. */
export function fetchRows(search: Record<string, unknown>) {
  const sort = String(search.sort)
  const desc = sort.startsWith('-')
  const field = sort.replace(/^-/, '') as keyof Row
  const filtered = rows
    .filter((row) => !search.status || row.status === search.status)
    .filter(
      (row) =>
        !search.q ||
        row.code.includes(String(search.q)) ||
        row.customer.includes(String(search.q)),
    )
    .toSorted((a, b) => (a[field] > b[field] ? 1 : -1) * (desc ? -1 : 1))
  const page = Number(search.page)
  const size = Number(search.pageSize)
  return {
    items: filtered.slice((page - 1) * size, page * size),
    total: filtered.length,
  }
}
