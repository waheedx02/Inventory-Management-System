export interface OrderSummary {
  id: number
  created_at: string
  total: number
  printed: number
  item_count: number
}

export interface OrderItemRecord {
  id: number
  order_id: number
  product_id: number | null
  product_name: string
  sku: string
  price: number
  quantity: number
}

export interface OrderDetail extends OrderSummary {
  items: OrderItemRecord[]
}

export type DateFilter =
  | 'all'
  | 'today'
  | 'yesterday'
  | '7days'
  | '30days'
  | 'month'
  | 'custom'