import { contextBridge, ipcRenderer } from 'electron'

export interface ProductInput {
  name: string
  sku: string
  category_id: number | null
  price: number
  quantity: number
  min_stock_level: number
}

export interface OrderItemInput {
  id: number
  name: string
  sku: string
  price: number
  cartQuantity: number
}

const api = {
  products: {
    getAll: () => ipcRenderer.invoke('products:getAll'),
    getArchived: () => ipcRenderer.invoke('products:getArchived'),
    add: (product) => ipcRenderer.invoke('products:add', product),
    update: (product) => ipcRenderer.invoke('products:update', product),
    delete: (id) => ipcRenderer.invoke('products:delete', id),
    archive: (id) => ipcRenderer.invoke('products:archive', id),
    restore: (id) => ipcRenderer.invoke('products:restore', id),
    hasOrderHistory: (id: number) => ipcRenderer.invoke('products:hasOrderHistory',id),
  },

  categories: {
    getAll: () => ipcRenderer.invoke('categories:get'),
    add: (name: string) => ipcRenderer.invoke('categories:add', name),
    delete: (id: number) => ipcRenderer.invoke('categories:delete', id)
  },

  orders: {
    process: (cart: OrderItemInput[], printed?: boolean) =>
      ipcRenderer.invoke('orders:process', cart, printed),
    getAll: () => ipcRenderer.invoke('orders:get'),
    getById: (id: number) => ipcRenderer.invoke('orders:getById', id)
  },

  suppliers: {
    getAll: () =>
      ipcRenderer.invoke('suppliers:getAll'),

    getArchived: () =>
      ipcRenderer.invoke('suppliers:getArchived'),

    getById: (id: number) =>
      ipcRenderer.invoke('suppliers:getById', id),

    add: (supplier: {
      name: string
      company?: string
      phone?: string
      email?: string
      address?: string
      notes?: string
    }) =>
      ipcRenderer.invoke('suppliers:add', supplier),

    update: (
      id: number,
      supplier: {
        name: string
        company?: string
        phone?: string
        email?: string
        address?: string
        notes?: string
      }
    ) =>
      ipcRenderer.invoke(
        'suppliers:update',
        id,
        supplier
      ),

    delete: (id: number) =>
      ipcRenderer.invoke('suppliers:delete', id),

    archive: (id: number) =>
      ipcRenderer.invoke('suppliers:archive', id),

    restore: (id: number) =>
      ipcRenderer.invoke('suppliers:restore', id),

    hasPurchaseHistory: (id: number) =>
      ipcRenderer.invoke(
        'suppliers:hasPurchaseHistory',
        id
      )
  },
  purchases: {
    getAll: () =>
      ipcRenderer.invoke('purchases:getAll'),

    getById: (id: number) =>
      ipcRenderer.invoke('purchases:getById', id),

    getBySupplier: (supplierId: number) =>
      ipcRenderer.invoke(
        'purchases:getBySupplier',
        supplierId
      ),

    create: (purchase: {
      supplierId: number
      items: {
        productId: number
        quantity: number
        costPrice: number
      }[]
      paymentStatus: 'PAID' | 'PARTIAL' | 'UNPAID'
      paidAmount: number
      notes?: string
    }) =>
      ipcRenderer.invoke(
        'purchases:create',
        purchase
      )
  },
  
  database: {
    getPath: () => ipcRenderer.invoke('database:getPath'),
    backup: () => ipcRenderer.invoke('database:backup'),
    restore: () => ipcRenderer.invoke('database:restore')
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore
  window.api = api
}

export type CustomAPI = typeof api