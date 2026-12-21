export type ProductCategory = 'books' | 'audio' | 'accessories' | 'stationery'
export type CustomerTier = 'vip' | 'regular' | 'new'

export interface CategoryPerformanceItem {
  category: ProductCategory
  revenue: number
  units: number
  marginPct: number
}

export interface TierBreakdownItem {
  tier: CustomerTier
  count: number
  totalSpent: number
}

export interface ReportsSummary {
  avgOrderValue: number
  repeatCustomerRate: number
  grossMarginPct: number
  cancelledRate: number
}

export interface ReportsData {
  categoryPerformance: CategoryPerformanceItem[]
  tierBreakdown: TierBreakdownItem[]
  summary: ReportsSummary
}
