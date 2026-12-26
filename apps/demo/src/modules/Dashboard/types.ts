export type DashboardRange = '30d' | '6m' | '12m'
export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'cancelled'
export type ProductCategory = 'books' | 'audio' | 'accessories' | 'stationery'

export interface DashboardWaiting {
  pendingOrdersCount: number
  pendingOrdersValue: number
  toShipOrdersCount: number
  toShipOrdersValue: number
  outOfStockCount: number
  lowStockCount: number
}

export interface DashboardKpis {
  totalRevenue: number
  revenueChangePct: number | null
  totalOrders: number
  ordersChangePct: number | null
  avgOrderValue: number
  avgOrderValueChangePct: number | null
  buyingCustomers: number
  buyingCustomersChangePct: number | null
  fulfillmentRate: number
  fulfillmentChangePct: number | null
}

export interface RevenuePoint {
  key: string
  label: string
  from: string
  to: string
  revenue: number
  orders: number
  partial: boolean
}

export interface StatusBreakdownItem {
  status: OrderStatus
  count: number
  revenue: number
}

export interface RecentOrderSummary {
  id: string
  code: string
  customerId: string
  customer: string
  customerEn?: string
  status: OrderStatus
  total: number
  createdAt: string
}

export interface LowStockProductSummary {
  id: string
  sku: string
  name: string
  nameEn: string
  stock: number
  lowStockThreshold: number
  category: ProductCategory
}

export interface DashboardData {
  range: DashboardRange
  period: { from: string; to: string }
  waiting: DashboardWaiting
  kpis: DashboardKpis
  revenueSeries: RevenuePoint[]
  statusBreakdown: StatusBreakdownItem[]
  recentOrders: RecentOrderSummary[]
  lowStockProducts: LowStockProductSummary[]
}
