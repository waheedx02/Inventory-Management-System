export interface Supplier {
  id: number
  name: string
  company: string | null
  phone: string | null
  email: string | null
  address: string | null
  notes: string | null
  archived: number
  created_at: string
}

export interface SupplierInput {
  name: string
  company: string
  phone: string
  email: string
  address: string
  notes: string
}

export type SupplierTab = 'active' | 'archived'