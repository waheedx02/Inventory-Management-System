import { create } from 'zustand'
import {
  persist,
  createJSONStorage
} from 'zustand/middleware'

import type {
  PaymentStatus,
  ReceiveStockItem
} from '../components/RecieveStockPage/types'

interface ReceiveStockStore {
  supplierId: number | null
  items: ReceiveStockItem[]
  paymentStatus: PaymentStatus
  paidAmount: number
  notes: string

  setSupplierId: (
    supplierId: number | null
  ) => void

  setItems: (
    items: ReceiveStockItem[]
  ) => void

  setPaymentStatus: (
    status: PaymentStatus
  ) => void

  setPaidAmount: (
    amount: number
  ) => void

  setNotes: (
    notes: string
  ) => void

  clearForm: () => void
}

export const useReceiveStockStore =
  create<ReceiveStockStore>()(
    persist(
      (set) => ({
        supplierId: null,
        items: [],
        paymentStatus: 'PAID',
        paidAmount: 0,
        notes: '',

        setSupplierId: (supplierId) =>
          set({ supplierId }),

        setItems: (items) =>
          set({ items }),

        setPaymentStatus: (paymentStatus) =>
          set({ paymentStatus }),

        setPaidAmount: (paidAmount) =>
          set({ paidAmount }),

        setNotes: (notes) =>
          set({ notes }),

        clearForm: () =>
          set({
            supplierId: null,
            items: [],
            paymentStatus: 'PAID',
            paidAmount: 0,
            notes: ''
          })
      }),
      {
        name: 'receive-stock-draft',
        storage: createJSONStorage(
          () => localStorage
        )
      }
    )
  )