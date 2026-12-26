import type { Product } from '@/mocks/db'

export type { Product, ProductCategory, ProductStatus } from '@/mocks/db'

export interface ProductSale {
  orderId: string
  orderCode: string
  customerId: string
  customer: string
  customerEn: string
  qty: number
  unitPrice: number
  total: number
  status: string
  createdAt: string
}

export interface ProductDetail extends Product {
  totalUnitsSold: number
  totalRevenue: number
  recentSales: ProductSale[]
}
