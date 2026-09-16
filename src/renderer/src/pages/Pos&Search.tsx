import { useState, useEffect } from 'react'
import {
  FiSearch,
  FiMinus,
  FiPlus,
  FiCheck,
  FiPrinter,
  FiTrash
} from 'react-icons/fi'
import { useCartStore } from '../stores/cartStore'

interface Product {
  id: number
  name: string
  sku: string
  price: number
  quantity: number
}

type EditableCartField = 'price' | 'quantity'

export function PosPage(): JSX.Element {
  const [products, setProducts] = useState<Product[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  const [editingCartCell, setEditingCartCell] = useState<{
    id: number
    field: EditableCartField
  } | null>(null)

  // Global cart state
  const cart = useCartStore((state) => state.cart)
  const addToCart = useCartStore(
    (state) => state.addToCart
  )
  const removeFromCart = useCartStore(
    (state) => state.removeFromCart
  )
  const updateCartQuantity = useCartStore(
    (state) => state.updateQuantity
  )
  const setCartQuantity = useCartStore(
    (state) => state.setQuantity
  )
  const updateCartPrice = useCartStore(
    (state) => state.updatePrice
  )
  const clearCart = useCartStore(
    (state) => state.clearCart
  )
  const syncProducts = useCartStore(
    (state) => state.syncProducts
  )

  const loadProducts = async () => {
    try {
      const data = await window.api.products.getAll()

      setProducts(data)

      // Keep the existing cart in sync with
      // the latest inventory quantities.
      syncProducts(data)
    } catch (err) {
      console.error(
        'Failed to load products:',
        err
      )
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  const filteredProducts = products.filter((p) => {
    const query = searchQuery
      .toLowerCase()
      .trim()

    return (
      p.name
        .toLowerCase()
        .includes(query) ||
      (p.sku &&
        p.sku
          .toLowerCase()
          .includes(query))
    )
  })

  const handleAddToCart = (product: Product) => {
    if (product.quantity <= 0) {
      return
    }

    addToCart({
      id: product.id,
      name: product.name,
      sku: product.sku || '',
      price: product.price,
      quantity: product.quantity
    })
  }

  const handleRemoveFromCart = (id: number) => {
    removeFromCart(id)
  }

  // Stepper: nudges cartQuantity by +/-1.
  // Hitting 0 removes the line.
  const handleQuantityChange = (
    id: number,
    delta: number
  ) => {
    updateCartQuantity(id, delta)
  }

  // Typed-in exact quantity.
  // Clamped to available stock.
  const commitCartQuantity = (
    item: (typeof cart)[number],
    rawValue: string
  ) => {
    setEditingCartCell(null)

    const parsed = parseInt(rawValue, 10)

    if (Number.isNaN(parsed)) {
      return
    }

    setCartQuantity(item.id, parsed)
  }

  // Bargained price — overrides this line item only.
  // Never changes the master product record.
  const commitCartPrice = (
    item: (typeof cart)[number],
    rawValue: string
  ) => {
    setEditingCartCell(null)

    const parsed = parseFloat(rawValue)

    if (
      Number.isNaN(parsed) ||
      parsed < 0
    ) {
      return
    }

    updateCartPrice(item.id, parsed)
  }

  const totalAmount = cart.reduce(
    (sum, item) =>
      sum +
      item.price * item.cartQuantity,
    0
  )

  const handleCheckout = async (
    shouldPrint: boolean
  ) => {
    if (cart.length === 0) {
      return
    }

    try {
      // 1. Deduct stock in SQLite
      await window.api.orders.process(
        cart,
        shouldPrint
      )

      // 2. Trigger print dialog if requested
      if (shouldPrint) {
        window.print()
      }

      // 3. Clear the global cart only
      // after successful checkout
      clearCart()

      // 4. Refresh product stock
      await loadProducts()
    } catch (error) {
      console.error(
        'Checkout failed:',
        error
      )

      alert(
        'Failed to process order. Please try again.'
      )
    }
  }

  return (
    <>
      <div className="grid grid-cols-12 gap-6 h-full">
        {/* Product Search & List */}
        <div className="col-span-8 flex flex-col gap-4 min-h-0">
          {/* Search bar */}
          <div className="relative">
            <FiSearch
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search products by name or SKU..."
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(e.target.value)
              }
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
              autoFocus
            />
          </div>

          {/* Product list */}
          <div className="flex-1 min-h-0 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-sm">
                {searchQuery
                  ? `No products match "${searchQuery}"`
                  : 'No products found.'}
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredProducts.map((p) => {
                  const outOfStock =
                    p.quantity <= 0

                  const lowStock =
                    !outOfStock &&
                    p.quantity <= 5

                  return (
                    <button
                      key={p.id}
                      onClick={() =>
                        handleAddToCart(p)
                      }
                      disabled={outOfStock}
                      className="group w-full flex items-center gap-4 px-4 py-3.5 text-left bg-white hover:bg-indigo-50/40 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {/* Product initial */}
                      <div className="w-10 h-10 shrink-0 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-600 flex items-center justify-center text-sm font-semibold shadow-sm group-hover:bg-indigo-100 group-hover:border-indigo-300 transition-colors">
                        {p.name
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      {/* Name + SKU */}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-slate-800 truncate">
                          {p.name}
                        </div>

                        <div className="text-xs text-slate-400 mt-1 truncate">
                          SKU:{' '}
                          {p.sku ||
                            'No SKU'}
                        </div>
                      </div>

                      {/* Stock badge */}
                      <span
                        className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-full border ${
                          outOfStock
                            ? 'bg-red-50 text-red-600 border-red-100'
                            : lowStock
                              ? 'bg-amber-50 text-amber-600 border-amber-100'
                              : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                        }`}
                      >
                        {outOfStock
                          ? 'Out of stock'
                          : `${p.quantity} in stock`}
                      </span>

                      {/* Price */}
                      <span className="w-20 shrink-0 text-right text-sm font-bold text-indigo-600">
                        $
                        {p.price.toFixed(
                          2
                        )}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Order Cart */}
        <div className="col-span-4 rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col min-h-0 overflow-hidden">
          {/* Cart Header */}
          <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  Current Order
                </h3>

                <p className="text-xs text-slate-400 mt-0.5">
                  Review items before checkout
                </p>
              </div>

              <div className="flex items-center justify-center min-w-7 h-7 px-2 rounded-full bg-indigo-50 border border-indigo-100">
                <span className="text-xs font-semibold text-indigo-600">
                  {cart.length}{' '}
                  {cart.length === 1
                    ? 'item'
                    : 'items'}
                </span>
              </div>
            </div>
          </div>

          {/* Cart Items */}
          <div className="flex-1 min-h-0 overflow-y-auto">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-slate-400"
                  >
                    <circle
                      cx="9"
                      cy="21"
                      r="1"
                    />
                    <circle
                      cx="20"
                      cy="21"
                      r="1"
                    />
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h7.72a2 2 0 0 0 2-1.61L21 6H6" />
                  </svg>
                </div>

                <p className="text-sm font-medium text-slate-600">
                  Your cart is empty
                </p>

                <p className="text-xs text-slate-400 mt-1 max-w-[220px]">
                  Search for a product and add it to the order.
                </p>
              </div>
            ) : (
              <div className="p-4 space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-slate-100 bg-slate-50/50 p-3.5 transition-colors hover:border-slate-200 hover:bg-slate-50"
                  >
                    {/* Product Name + Remove */}
                    <div className="flex justify-between items-start gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-700 truncate">
                          {item.name}
                        </div>

                        <div className="text-xs text-slate-400 mt-0.5">
                          {item.sku ||
                            'No SKU'}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveFromCart(
                            item.id
                          )
                        }
                        aria-label={`Remove ${item.name}`}
                        className="shrink-0 w-7 h-7 flex items-center justify-center rounded-md text-red-400 bg-red-50 hover:bg-red-100 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <FiTrash size={13} />
                      </button>
                    </div>

                    {/* Quantity + Price */}
                    <div className="flex items-center justify-between mt-3">
                      {/* Quantity */}
                      <div>
                        <div className="text-[10px] uppercase tracking-wide font-medium text-slate-400 mb-1">
                          Quantity
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              handleQuantityChange(
                                item.id,
                                -1
                              )
                            }
                            aria-label="Decrease quantity"
                            className="w-7 h-7 flex items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                          >
                            <FiMinus size={11} />
                          </button>

                          {editingCartCell?.id ===
                            item.id &&
                          editingCartCell.field ===
                            'quantity' ? (
                            <input
                              type="number"
                              min={1}
                              max={item.quantity}
                              autoFocus
                              defaultValue={
                                item.cartQuantity
                              }
                              onBlur={(e) =>
                                commitCartQuantity(
                                  item,
                                  e.target.value
                                )
                              }
                              onKeyDown={(e) => {
                                if (
                                  e.key ===
                                  'Enter'
                                ) {
                                  e.currentTarget.blur()
                                }

                                if (
                                  e.key ===
                                  'Escape'
                                ) {
                                  setEditingCartCell(
                                    null
                                  )
                                }
                              }}
                              className="w-10 h-7 text-center text-sm font-semibold border border-indigo-400 rounded-md bg-white outline-none ring-2 ring-indigo-100"
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setEditingCartCell(
                                  {
                                    id: item.id,
                                    field: 'quantity'
                                  }
                                )
                              }
                              title="Click to type an exact quantity"
                              className="w-9 h-7 flex items-center justify-center text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-md hover:border-indigo-300 hover:text-indigo-600 transition-colors cursor-pointer"
                            >
                              {item.cartQuantity}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              handleQuantityChange(
                                item.id,
                                1
                              )
                            }
                            disabled={
                              item.cartQuantity >=
                              item.quantity
                            }
                            aria-label="Increase quantity"
                            className="w-7 h-7 flex items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                          >
                            <FiPlus size={11} />
                          </button>
                        </div>
                      </div>

                      {/* Unit Price */}
                      <div className="text-right">
                        <div className="text-[10px] uppercase tracking-wide font-medium text-slate-400 mb-1">
                          Unit Price
                        </div>

                        {editingCartCell?.id ===
                          item.id &&
                        editingCartCell.field ===
                          'price' ? (
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            autoFocus
                            defaultValue={
                              item.price
                            }
                            onBlur={(e) =>
                              commitCartPrice(
                                item,
                                e.target.value
                              )
                            }
                            onKeyDown={(e) => {
                              if (
                                e.key ===
                                'Enter'
                              ) {
                                e.currentTarget.blur()
                              }

                              if (
                                e.key ===
                                'Escape'
                              ) {
                                setEditingCartCell(
                                  null
                                )
                              }
                            }}
                            className="w-20 h-7 text-right text-sm font-medium border border-indigo-400 rounded-md bg-white outline-none ring-2 ring-indigo-100 px-1.5"
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setEditingCartCell(
                                {
                                  id: item.id,
                                  field: 'price'
                                }
                              )
                            }
                            title="Click to change this sale's price"
                            className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer"
                          >
                            $
                            {item.price.toFixed(
                              2
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Line Total */}
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                      <span className="text-xs text-slate-400">
                        {item.cartQuantity} × $
                        {item.price.toFixed(
                          2
                        )}
                      </span>

                      <span className="text-sm font-bold text-slate-800">
                        $
                        {(
                          item.price *
                          item.cartQuantity
                        ).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Checkout Footer */}
          <div className="border-t border-slate-200 bg-white px-5 py-4">
            {/* Total */}
            <div className="flex items-end justify-between mb-4">
              <div>
                <span className="block text-xs text-slate-400 uppercase tracking-wide font-medium">
                  Order Total
                </span>

                <span className="text-xs text-slate-400">
                  {cart.length}{' '}
                  {cart.length === 1
                    ? 'product'
                    : 'products'}
                </span>
              </div>

              <span className="text-2xl font-bold text-indigo-600">
                $
                {totalAmount.toFixed(
                  2
                )}
              </span>
            </div>

            {/* Checkout Buttons */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  handleCheckout(false)
                }
                disabled={cart.length === 0}
                className="py-2.5 px-3 flex items-center justify-center gap-2 border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                <FiCheck size={15} />
                Complete
              </button>

              <button
                type="button"
                onClick={() =>
                  handleCheckout(true)
                }
                disabled={cart.length === 0}
                className="py-2.5 px-3 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer shadow-sm"
              >
                <FiPrinter size={15} />
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Hidden Printable Receipt */}
      <div
        id="printable-receipt"
        className="hidden print:block"
      >
        <div className="text-center font-bold text-base mb-1">
          INVENTORY POS STORE
        </div>

        <div className="text-center text-xs border-b border-black pb-2 mb-2">
          Date:{' '}
          {new Date().toLocaleString()}
        </div>

        <div className="border-b border-dashed border-black pb-2 mb-2">
          {cart.map((item) => (
            <div
              key={item.id}
              className="mb-1"
            >
              <div className="font-bold">
                {item.name}
              </div>

              <div className="flex justify-between text-xs">
                <span>
                  {item.cartQuantity} x $
                  {item.price.toFixed(
                    2
                  )}
                </span>

                <span>
                  $
                  {(
                    item.price *
                    item.cartQuantity
                  ).toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-between font-bold text-sm">
          <span>TOTAL:</span>
          <span>
            ${totalAmount.toFixed(2)}
          </span>
        </div>
      </div>
    </>
  )
}