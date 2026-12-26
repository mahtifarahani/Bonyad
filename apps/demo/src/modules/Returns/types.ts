import type { PaymentMethod } from '@/mocks/db'

export type ReturnStatus = 'pending' | 'approved' | 'rejected'
export type ReturnReasonCategory =
  | 'damaged'
  | 'wrong_item'
  | 'not_as_described'
  | 'changed_mind'
export type ReturnPhotoKind = 'box' | 'product' | 'defect' | 'label'

export interface ReturnPhoto {
  id: string
  kind: ReturnPhotoKind
  captionFa: string
  captionEn: string
}

export interface ReturnHistoryItem {
  id: string
  at: string
  actorFa: string
  actorEn: string
  actionFa: string
  actionEn: string
  tone?: 'info' | 'success' | 'destructive' | 'warning'
}

export interface ReturnRequest {
  id: string
  code: string
  status: ReturnStatus
  orderId: string
  orderCode: string
  orderDate: string
  orderTotal: number
  orderItemsCount: number
  orderPaymentMethod: PaymentMethod
  customerId: string
  customerName: string
  customerNameEn: string
  customerEmail: string
  customerPhone: string
  customerCity: string
  customerCityEn: string
  customerTier: 'vip' | 'regular' | 'new'
  customerOrdersCount: number
  customerTotalSpent: number
  productId: string
  productName: string
  productNameEn: string
  productSku: string
  qty: number
  amount: number
  refundedAmount?: number
  reasonCategory: ReturnReasonCategory
  reasonFa: string
  reasonEn: string
  photos: ReturnPhoto[]
  createdAt: string
  resolvedAt?: string
  decisionNote?: string
  decisionNoteEn?: string
  history: ReturnHistoryItem[]
}

export interface ReturnsListResponse {
  items: ReturnRequest[]
  counts: {
    queue: number
    done: number
  }
}
