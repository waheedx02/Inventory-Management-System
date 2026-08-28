import { contextBridge, ipcRenderer } from 'electron'

// Define the API object that will be attached to window.api
const api = {
  products: {
    getAll: () => ipcRenderer.invoke('products:get'),
    add: (product: {
      name: string
      sku: string
      category_id: number | null
      price: number
      quantity: number
      min_stock_level: number
    }) => ipcRenderer.invoke('products:add', product),
    delete: (id: number) => ipcRenderer.invoke('products:delete', id)
  }
}

// Expose the API to the renderer process via window.api
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // Fallback for non-context-isolated environments
  // @ts-ignore (ignore context isolation warning)
  window.api = api
}

export type CustomAPI = typeof api
