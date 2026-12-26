export type ProductCategory = 'books' | 'audio' | 'accessories' | 'stationery'

export interface ReportsSummary {
  revenue: number
  revenueChangePct: number | null
  orders: number
  ordersChangePct: number | null
  avgOrderValue: number
  avgOrderValueChangePct: number | null
  cancelledRate: number
  cancelledCount: number
  cancelledRateChangePct: number | null
}

export interface ReportSeriesPoint {
  key: string
  label: string
  from: string
  to: string
  revenue: number
  orders: number
  avgOrder: number
  cancelledCount: number
  cancelledRate: number
  partial: boolean
}

export interface CategoryBreakdownItem {
  category: ProductCategory
  revenue: number
  units: number
  ordersCount: number
  sharePct: number
  avgItemPrice: number
}

export interface TopProductItem {
  id: string
  sku: string
  name: string
  nameEn: string
  category: ProductCategory
  revenue: number
  units: number
}

export interface TopCityItem {
  city: string
  cityEn: string
  revenue: number
  orders: number
}

export interface ReportsData {
  period: { from: string; to: string }
  summary: ReportsSummary
  series: ReportSeriesPoint[]
  categoryBreakdown: CategoryBreakdownItem[]
  topProducts: TopProductItem[]
  topCities: TopCityItem[]
}
