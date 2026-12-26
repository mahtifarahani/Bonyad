import type { ProductCategory } from '@/mocks/db'

export type { ProductCategory }
export type DiscountType = 'percent' | 'fixed'
export type DiscountStatus = 'active' | 'scheduled' | 'ended' | 'off'

export interface Discount {
  id: string
  code: string
  titleFa: string
  titleEn: string
  type: DiscountType
  value: number
  startsAt: string
  endsAt: string
  categories: ProductCategory[]
  productId?: string
  productName?: string
  productNameEn?: string
  usageLimit: number | null
  usedCount: number
  onePerCustomer: boolean
  enabled: boolean
  status: DiscountStatus
  descriptionFa: string
  descriptionEn: string
}

export interface DiscountProductOption {
  id: string
  sku: string
  name: string
  nameEn: string
}

export interface DiscountPayload {
  code: string
  title: string
  type: DiscountType
  value: number
  startsAt: string
  endsAt: string
  categories: ProductCategory[]
  productId?: string
  usageLimit: number | null
  onePerCustomer: boolean
  enabled: boolean
  description: string
}
