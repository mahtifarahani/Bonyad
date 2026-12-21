export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'cancelled'

export interface OrderItem {
  name: string
  qty: number
}

export interface Order {
  id: string
  code: string
  customer: string
  status: OrderStatus
  total: number
  createdAt: string
  items: OrderItem[]
  /** Why the order was cancelled; `''` on other orders. */
  note: string
}

export interface LogEntry {
  id: number
  level: 'info' | 'warn' | 'error'
  message: string
  createdAt: string
}

const statuses: OrderStatus[] = ['pending', 'paid', 'shipped', 'cancelled']
const customers = [
  'علی رضایی',
  'مریم احمدی',
  'رضا کریمی',
  'سارا محمدی',
  'حسین نوری',
]
const products = ['کتاب', 'هدفون', 'ماگ', 'دفترچه']
const levels: LogEntry['level'][] = ['info', 'warn', 'error']
const DAY = 86_400_000
const BASE = Date.UTC(2026, 0, 1)

// Deterministic fixtures so pages and tests see the same data every run.
export const orders: Order[] = Array.from({ length: 137 }, (_, i) => ({
  id: String(i + 1),
  code: `ORD-${String(1000 + i)}`,
  customer: customers[i % customers.length],
  status: statuses[i % statuses.length],
  total: ((i * 7919) % 50) * 100_000 + 50_000,
  // An ISO date (yyyy-MM-dd): the order form edits it with DatePicker.
  createdAt: new Date(BASE + i * DAY).toISOString().slice(0, 10),
  items: [{ name: products[i % products.length], qty: (i % 3) + 1 }],
  note:
    statuses[i % statuses.length] === 'cancelled' ? 'مشتری انصراف داد.' : '',
}))

export const logs: LogEntry[] = Array.from({ length: 250 }, (_, i) => ({
  id: 250 - i,
  level: levels[i % levels.length],
  message: `رویداد شماره ${250 - i}`,
  createdAt: new Date(BASE - i * 3_600_000).toISOString(),
}))
