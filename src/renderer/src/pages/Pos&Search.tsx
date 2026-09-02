import { useState, useEffect } from 'react'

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

export function PosPage(): JSX.Element {
  const [products, setProducts] = useState<Product[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [cart, setCart] = useState<CartItem[]>([])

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
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, cartQuantity: item.cartQuantity + 1 } : item
        )
      }
      return [...prevCart, { ...product, cartQuantity: 1 }]
    })
  }

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.cartQuantity, 0)

  const handleCheckout = async (shouldPrint: boolean) => {
    if (cart.length === 0) return

    try {
      // 1. Deduct stock in SQLite
      await window.api.orders.process(cart)

      // 2. Trigger print dialog if requested
      if (shouldPrint) {
        window.print()
      }

      // 3. Reset POS state
      setCart([])
      loadProducts() // Refresh the grid to show new stock levels
    } catch (error) {
      console.error('Checkout failed:', error)
      alert('Failed to process order. Please try again.')
    }
  }

  return (
    <>
      <div className="grid grid-cols-12 gap-6 h-full">
        {/* Product Search & Grid */}
        <div className="col-span-8 flex flex-col gap-4">
          <input
            type="text"
            placeholder="Search products by name or SKU..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl shadow-xs focus:ring-2 focus:ring-indigo-500 outline-hidden transition-all"
            autoFocus
          />

          <div className="flex-1 bg-white p-4 rounded-xl border border-slate-200 shadow-xs overflow-y-auto">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12 text-slate-400 font-medium">
                {searchQuery ? `No products match "${searchQuery}"` : 'No products found.'}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                {filteredProducts.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => addToCart(p)}
                    disabled={p.quantity <= 0}
                    className="p-4 border border-slate-200 rounded-xl text-left hover:border-indigo-500 hover:shadow-md transition-all bg-white disabled:opacity-50 flex flex-col justify-between"
                  >
                    <div>
                      <div className="font-bold text-slate-800 line-clamp-1">{p.name}</div>
                      <div className="text-xs text-slate-400 mt-1">SKU: {p.sku || 'N/A'}</div>
                    </div>
                    <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-100">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                        Stock: {p.quantity}
                      </span>
                      <span className="font-bold text-indigo-600">${p.price.toFixed(2)}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Order Cart */}
        <div className="col-span-4 bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold border-b border-slate-100 pb-3 mb-4">Current Order</h3>
            {cart.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm">Cart is empty</div>
            ) : (
              <div className="space-y-3 overflow-y-auto max-h-[400px]">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-center text-sm border-b border-slate-50 pb-2">
                    <div>
                      <div className="font-semibold text-slate-700">{item.name}</div>
                      <div className="text-xs text-slate-400">
                        ${item.price.toFixed(2)} x {item.cartQuantity}
                      </div>
                    </div>
                    <div className="font-bold text-slate-800">
                      ${(item.price * item.cartQuantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-4">
            <div className="flex justify-between items-center text-lg font-bold">
              <span>Total Amount:</span>
              <span className="text-indigo-600">${totalAmount.toFixed(2)}</span>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleCheckout(false)}
                disabled={cart.length === 0}
                className="flex-1 py-3 bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white font-semibold rounded-xl shadow-md transition-colors cursor-pointer"
              >
                ✅ Complete Only
              </button>

              <button
                onClick={() => handleCheckout(true)}
                disabled={cart.length === 0}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold rounded-xl shadow-md transition-colors cursor-pointer"
              >
                🖨️ Complete & Print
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