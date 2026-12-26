// Replace with the API's types (or re-export the generated ones).
export type CustomerStatus = 'active' | 'inactive'

export interface Customer {
  id: string
  name: string
  status: CustomerStatus
  createdAt: string
}
