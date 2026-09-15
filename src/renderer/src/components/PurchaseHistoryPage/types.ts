export type PaymentStatus =
  | 'PAID'
  | 'PARTIAL'
  | 'UNPAID'

export interface Purchase {
  id: number
  supplier_id: number
  supplier_name: string
  total: number
  payment_status: PaymentStatus
  paid_amount: number
  notes: string | null
  created_at: string
}

export interface PurchaseItem {
  id: number
  purchase_id: number
  product_id: number
  product_name: string
  sku: string | null
  quantity: number
  cost_price: number
  total: number
}

export interface PurchaseDetails extends Purchase {
  items: PurchaseItem[]
}