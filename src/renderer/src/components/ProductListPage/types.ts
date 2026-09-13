export interface Product {
  id: number
  name: string
  sku: string
  category_id: number | null
  category_name?: string
  price: number
  quantity: number
}

export interface Category {
  id: number
  name: string
}

export interface NewProduct {
  name: string
  sku: string
  price: string
  quantity: string
}

export type EditableField = 'price' | 'quantity'
export type ProductTab = 'active' | 'archived'
