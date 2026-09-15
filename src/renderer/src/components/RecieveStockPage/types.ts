export type PaymentStatus =
  | 'PAID'
  | 'PARTIAL'
  | 'UNPAID'

export interface ReceiveStockItem {
  productId: number
  productName: string
  sku: string | null
  currentStock: number
  quantity: number
  costPrice: number
}

export interface ReceiveStockForm {
  supplierId: number | null
  items: ReceiveStockItem[]
  paymentStatus: PaymentStatus
  paidAmount: number
  notes: string
}