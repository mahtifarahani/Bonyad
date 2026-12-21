export interface Invoice {
  id: string
  customer: string
  total: number
  status: 'pending' | 'paid'
}
