export type DashboardRange = '30d' | '6m' | '12m'
export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'cancelled'
export type ProductCategory = 'books' | 'audio' | 'accessories' | 'stationery'

export interface DashboardKpis {
  totalRevenue: number
  revenueChangePct: number
  totalOrders: number
  ordersChangePct: number
  activeCustomers: number
  customersChangePct: number
  fulfillmentRate: number
  fulfillmentChangePct: number
}

export interface RevenuePoint {
  key: string
  labelFa: string
  labelEn: string
  revenue: number
  orders: number
}

export interface StatusBreakdownItem {
  status: OrderStatus
  count: number
  revenue: number
}

export interface RecentOrderSummary {
  id: string
  code: string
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
  kpis: DashboardKpis
  revenueSeries: RevenuePoint[]
  statusBreakdown: StatusBreakdownItem[]
  recentOrders: RecentOrderSummary[]
  lowStockProducts: LowStockProductSummary[]
}
