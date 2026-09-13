import { useState, useEffect } from 'react'
import {
  FiSearch,
  FiMinus,
  FiPlus,
  FiCheck,
  FiPrinter,
  FiTrash
} from 'react-icons/fi'

interface Product {
  id: number
  name: string
  sku: string
  price: number
  quantity: number
}

interface CartItem extends Product {
  cartQuantity: number
}

type EditableCartField = 'price' | 'quantity'

export function PosPage(): JSX.Element {
  const [products, setProducts] = useState<Product[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [cart, setCart] = useState<CartItem[]>([])

  // Tracks which cart line + field ("price" or "quantity") is currently open for editing
  const [editingCartCell, setEditingCartCell] = useState<{ id: number; field: EditableCartField } | null>(null)

  const loadProducts = async () => {
    try {
      const data = await window.api.products.getAll()
      setProducts(data)
    } catch (err) {
      console.error('Failed to load products:', err)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  const filteredProducts = products.filter((p) => {
    const query = searchQuery.toLowerCase().trim()
    return (
      p.name.toLowerCase().includes(query) ||
      (p.sku && p.sku.toLowerCase().includes(query))
    )
  })

  const addToCart = (product: Product) => {
    if (product.quantity <= 0) return
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === product.id)
      if (existing) {
        if (existing.cartQuantity >= existing.quantity) return prevCart
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, cartQuantity: item.cartQuantity + 1 } : item
        )
      }
      return [...prevCart, { ...product, cartQuantity: 1 }]
    })
  }

  const removeFromCart = (id: number) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id))
  }

  // Stepper: nudges cartQuantity by +/-1, clamped to [0, stock]. Hitting 0 removes the line.
  const updateCartQuantity = (id: number, delta: number) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.id !== id) return item
          const nextQty = Math.min(item.quantity, Math.max(0, item.cartQuantity + delta))
          return { ...item, cartQuantity: nextQty }
        })
        .filter((item) => item.cartQuantity > 0)
    )
  }

  // Typed-in exact quantity (e.g. a bargained bulk amount), clamped to available stock.
  const commitCartQuantity = (item: CartItem, rawValue: string) => {
    setEditingCartCell(null)
    const parsed = parseInt(rawValue, 10)
    if (Number.isNaN(parsed)) return
    const clamped = Math.min(item.quantity, Math.max(0, parsed))
    setCart((prevCart) => {
      if (clamped === 0) return prevCart.filter((i) => i.id !== item.id)
      return prevCart.map((i) => (i.id === item.id ? { ...i, cartQuantity: clamped } : i))
    })
  }

  // Bargained price — overrides this line item only, never touches the master product record.
  const commitCartPrice = (item: CartItem, rawValue: string) => {
    setEditingCartCell(null)
    const parsed = parseFloat(rawValue)
    if (Number.isNaN(parsed) || parsed < 0) return
    setCart((prevCart) => prevCart.map((i) => (i.id === item.id ? { ...i, price: parsed } : i)))
  }

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.cartQuantity, 0)

  const handleCheckout = async (shouldPrint: boolean) => {
    if (cart.length === 0) return

    try {
      // 1. Deduct stock in SQLite
      await window.api.orders.process(cart, shouldPrint)

      // 2. Trigger print dialog if requested
      if (shouldPrint) {
        window.print()
      }

      // 3. Reset POS state
      setCart([])
      loadProducts() // Refresh to show new stock levels
    } catch (error) {
      console.error('Checkout failed:', error)
      alert('Failed to process order. Please try again.')
    }
  }

  return (
    <>
      <div className="grid grid-cols-12 gap-6 h-full">
        {/* Product Search & List */}
        <div className="col-span-8 flex flex-col gap-4 min-h-0">
          {/* Search bar */}
          <div className="relative">
            <FiSearch size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search products by name or SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
              autoFocus
            />
          </div>

          {/* Product list — polished vertical rows */}
          <div className="flex-1 min-h-0 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-sm">
                {searchQuery ? `No products match "${searchQuery}"` : 'No products found.'}
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredProducts.map((p) => {
                  const outOfStock = p.quantity <= 0
                  const lowStock = !outOfStock && p.quantity <= 5

                  return (
                    <button
                      key={p.id}
                      onClick={() => addToCart(p)}
                      disabled={outOfStock}
                      className="group w-full flex items-center gap-4 px-4 py-3.5 text-left bg-white hover:bg-indigo-50/40 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {/* Colored product initial */}
                      <div className="w-10 h-10 shrink-0 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-600 flex items-center justify-center text-sm font-semibold shadow-sm group-hover:bg-indigo-100 group-hover:border-indigo-300 transition-colors">
                        {p.name.charAt(0).toUpperCase()}
                      </div>

                      {/* Name + SKU */}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-slate-800 truncate">
                          {p.name}
                        </div>
                        <div className="text-xs text-slate-400 mt-1 truncate">
                          SKU: {p.sku || 'No SKU'}
                        </div>
                      </div>

                      {/* Stock badge — color reflects level */}
                      <span
                        className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-full border ${
                          outOfStock
                            ? 'bg-red-50 text-red-600 border-red-100'
                            : lowStock
                              ? 'bg-amber-50 text-amber-600 border-amber-100'
                              : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                        }`}
                      >
                        {outOfStock ? 'Out of stock' : `${p.quantity} in stock`}
                      </span>

                      {/* Price */}
                      <span className="w-20 shrink-0 text-right text-sm font-bold text-indigo-600">
                        ${p.price.toFixed(2)}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Order Cart */}
        <div className="col-span-4 rounded-lg border border-slate-200 p-5 flex flex-col justify-between min-h-0">
          <div className="flex flex-col min-h-0 flex-1">
            <h3 className="text-sm font-semibold text-slate-800 border-b border-slate-100 pb-3 mb-3">
              Current Order
            </h3>
            {cart.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm">Cart is empty</div>
            ) : (
              <div className="space-y-3 overflow-y-auto min-h-0 pr-1">
                {cart.map((item) => (
                  <div key={item.id} className="border-b border-slate-50 pb-3">
                    {/* Name + remove */}
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-700 truncate">{item.name}</div>
                        <div className="text-xs text-slate-400">{item.sku || 'No SKU'}</div>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        aria-label="Remove item"
                        className="text-red-500 hover:text-red-700 font-medium text-xs bg-red-50 hover:bg-red-100 px-3 py-1 rounded-md cursor-pointer"
                      >
                        <FiTrash size={14} />
                      </button>
                    </div>

                    {/* Quantity stepper + editable price */}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => updateCartQuantity(item.id, -1)}
                          aria-label="Decrease quantity"
                          className="w-6 h-6 flex items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-100 cursor-pointer"
                        >
                          <FiMinus size={11} />
                        </button>

                        {editingCartCell?.id === item.id && editingCartCell.field === 'quantity' ? (
                          <input
                            type="number"
                            min={1}
                            max={item.quantity}
                            autoFocus
                            defaultValue={item.cartQuantity}
                            onBlur={(e: React.FocusEvent<HTMLInputElement>) => commitCartQuantity(item, e.target.value)}
                            onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                              if (e.key === 'Enter') e.currentTarget.blur()
                              if (e.key === 'Escape') setEditingCartCell(null)
                            }}
                            className="w-12 text-center text-sm border border-indigo-400 rounded-md outline-none ring-2 ring-indigo-100 py-0.5"
                          />
                        ) : (
                          <button
                            onClick={() => setEditingCartCell({ id: item.id, field: 'quantity' })}
                            title="Click to type an exact quantity"
                            className="w-8 text-center text-sm font-semibold text-slate-700 hover:text-indigo-600 cursor-pointer"
                          >
                            {item.cartQuantity}
                          </button>
                        )}

                        <button
                          onClick={() => updateCartQuantity(item.id, 1)}
                          disabled={item.cartQuantity >= item.quantity}
                          aria-label="Increase quantity"
                          className="w-6 h-6 flex items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <FiPlus size={11} />
                        </button>
                      </div>

                      {editingCartCell?.id === item.id && editingCartCell.field === 'price' ? (
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          autoFocus
                          defaultValue={item.price}
                          onBlur={(e: React.FocusEvent<HTMLInputElement>) => commitCartPrice(item, e.target.value)}
                          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                            if (e.key === 'Enter') e.currentTarget.blur()
                            if (e.key === 'Escape') setEditingCartCell(null)
                          }}
                          className="w-20 text-right text-sm border border-indigo-400 rounded-md outline-none ring-2 ring-indigo-100 py-0.5 px-1.5"
                        />
                      ) : (
                        <button
                          onClick={() => setEditingCartCell({ id: item.id, field: 'price' })}
                          title="Click to change this sale's price"
                          className="text-xs text-slate-400 hover:text-indigo-600 cursor-pointer"
                        >
                          ${item.price.toFixed(2)} each
                        </button>
                      )}
                    </div>

                    {/* Line total */}
                    <div className="flex justify-end mt-1">
                      <span className="font-semibold text-slate-800 text-sm">
                        ${(item.price * item.cartQuantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-4 mt-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-500">Total</span>
              <span className="text-xl font-bold text-indigo-600">${totalAmount.toFixed(2)}</span>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleCheckout(false)}
                disabled={cart.length === 0}
                className="flex-1 py-2.5 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 disabled:opacity-40 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                <FiCheck size={15} />
                Complete Only
              </button>

              <button
                onClick={() => handleCheckout(true)}
                disabled={cart.length === 0}
                className="flex-1 py-2.5 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                <FiPrinter size={15} />
                Complete &amp; Print
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Hidden Printable Receipt */}
      <div id="printable-receipt" className="hidden print:block">
        <div className="text-center font-bold text-base mb-1">INVENTORY POS STORE</div>
        <div className="text-center text-xs border-b border-black pb-2 mb-2">
          Date: {new Date().toLocaleString()}
        </div>
        <div className="border-b border-dashed border-black pb-2 mb-2">
          {cart.map((item) => (
            <div key={item.id} className="mb-1">
              <div className="font-bold">{item.name}</div>
              <div className="flex justify-between text-xs">
                <span>{item.cartQuantity} x ${item.price.toFixed(2)}</span>
                <span>${(item.price * item.cartQuantity).toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-between font-bold text-sm">
          <span>TOTAL:</span>
          <span>${totalAmount.toFixed(2)}</span>
        </div>
      </div>
    </>
  )
}