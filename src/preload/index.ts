import { contextBridge, ipcRenderer } from 'electron'

export interface ProductInput {
  name: string
  sku: string
  category_id: number | null
  price: number
  quantity: number
  min_stock_level: number
}

const api = {
  products: {
    getAll: () => ipcRenderer.invoke('products:get'),
    add: (product: ProductInput) => ipcRenderer.invoke('products:add', product),
    delete: (id: number) => ipcRenderer.invoke('products:delete', id),
    update: (product: any) => ipcRenderer.invoke('products:update', product),
  },
  categories: {
    getAll: () => ipcRenderer.invoke('categories:get'),
    add: (name: string) => ipcRenderer.invoke('categories:add', name),
    delete: (id: number) => ipcRenderer.invoke('categories:delete', id)
  },
  orders: {
    process: (cart: any[]) => ipcRenderer.invoke('orders:process', cart)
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