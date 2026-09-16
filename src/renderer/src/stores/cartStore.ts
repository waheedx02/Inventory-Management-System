import { create } from 'zustand'

export interface CartItem {
  id: number
  name: string
  sku: string
  price: number
  quantity: number
  cartQuantity: number
}

interface CartStore {
  cart: CartItem[]

  addToCart: (product: {
    id: number
    name: string
    sku: string | null
    price: number
    quantity: number
  }) => void

  removeFromCart: (id: number) => void

  updateQuantity: (
    id: number,
    delta: number
  ) => void

  setQuantity: (
    id: number,
    quantity: number
  ) => void

  updatePrice: (
    id: number,
    price: number
  ) => void

  clearCart: () => void

  syncProducts: (
    products: {
      id: number
      quantity: number
    }[]
  ) => void
}

export const useCartStore = create<CartStore>((set) => ({
  cart: [],

  addToCart: (product) =>
    set((state) => {
      if (product.quantity <= 0) {
        return state
      }

      const existing = state.cart.find(
        (item) => item.id === product.id
      )

      if (existing) {
        if (existing.cartQuantity >= product.quantity) {
          return state
        }

        return {
          cart: state.cart.map((item) =>
            item.id === product.id
              ? {
                  ...item,
                  quantity: product.quantity,
                  cartQuantity: item.cartQuantity + 1
                }
              : item
          )
        }
      }

      return {
        cart: [
          ...state.cart,
          {
            id: product.id,
            name: product.name,
            sku: product.sku || '',
            price: product.price,
            quantity: product.quantity,
            cartQuantity: 1
          }
        ]
      }
    }),

  removeFromCart: (id) =>
    set((state) => ({
      cart: state.cart.filter(
        (item) => item.id !== id
      )
    })),

  updateQuantity: (id, delta) =>
    set((state) => ({
      cart: state.cart
        .map((item) => {
          if (item.id !== id) {
            return item
          }

          const nextQuantity = Math.min(
            item.quantity,
            Math.max(
              0,
              item.cartQuantity + delta
            )
          )

          return {
            ...item,
            cartQuantity: nextQuantity
          }
        })
        .filter((item) => item.cartQuantity > 0)
    })),

  setQuantity: (id, quantity) =>
    set((state) => ({
      cart: state.cart
        .map((item) => {
          if (item.id !== id) {
            return item
          }

          const clampedQuantity = Math.min(
            item.quantity,
            Math.max(0, quantity)
          )

          return {
            ...item,
            cartQuantity: clampedQuantity
          }
        })
        .filter((item) => item.cartQuantity > 0)
    })),

  updatePrice: (id, price) =>
    set((state) => ({
      cart: state.cart.map((item) =>
        item.id === id
          ? {
              ...item,
              price: Math.max(0, price)
            }
          : item
      )
    })),

  clearCart: () =>
    set({
      cart: []
    }),

  syncProducts: (products) =>
    set((state) => {
      const stockMap = new Map(
        products.map((product) => [
          product.id,
          product.quantity
        ])
      )

      return {
        cart: state.cart
          .map((item) => {
            const currentStock = stockMap.get(item.id)

            if (currentStock === undefined) {
              return item
            }

            return {
              ...item,
              quantity: currentStock,
              cartQuantity: Math.min(
                item.cartQuantity,
                currentStock
              )
            }
          })
          .filter((item) => item.cartQuantity > 0)
      }
    })
}))