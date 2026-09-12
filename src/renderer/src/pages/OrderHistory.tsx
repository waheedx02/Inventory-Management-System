import { useState, useEffect } from 'react'

interface OrderSummary {
  id: number
  created_at: string
  total: number
  printed: number
  item_count: number
}

interface OrderItemRecord {
  id: number
  order_id: number
  product_id: number | null
  product_name: string
  sku: string
  price: number
  quantity: number
}

interface OrderDetail extends OrderSummary {
  items: OrderItemRecord[]
}

export function OrderHistory(): JSX.Element {
  const [orders, setOrders] = useState<OrderSummary[]>([])
  const [selectedOrder, setSelectedOrder] = useState<OrderDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  const loadOrders = async () => {
    try {
      setLoading(true)
      const data = await window.api.orders.getAll()
      setOrders(data)
    } catch (err) {
      console.error('Failed to load orders:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrders()
  }, [])

  const openOrder = async (id: number) => {
    try {
      const data = await window.api.orders.getById(id)
      setSelectedOrder(data)
    } catch (err) {
      console.error('Failed to load order:', err)
    }
  }

  const filteredOrders = orders.filter(
    (o) => !searchQuery.trim() || String(o.id).includes(searchQuery.trim())
  )

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">Order History</h2>
        <input
          type="text"
          placeholder="Search by order #..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm w-56 outline-hidden focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-4">Order #</th>
              <th className="p-4">Date</th>
              <th className="p-4">Items</th>
              <th className="p-4">Total</th>
              <th className="p-4">Printed</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400">
                  Loading orders…
                </td>
              </tr>
            ) : filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400">
                  {searchQuery ? `No orders match "${searchQuery}"` : 'No orders yet.'}
                </td>
              </tr>
            ) : (
              filteredOrders.map((o) => (
                <tr key={o.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="p-4 font-mono text-xs font-semibold text-slate-700">#{o.id}</td>
                  <td className="p-4 text-slate-600">{formatDate(o.created_at)}</td>
                  <td className="p-4 text-slate-600">{o.item_count}</td>
                  <td className="p-4 font-bold text-indigo-600">${o.total.toFixed(2)}</td>
                  <td className="p-4">
                    {o.printed ? (
                      <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-600">
                        Printed
                      </span>
                    ) : (
                      <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-500">
                        Not printed
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => openOrder(o.id)}
                      className="text-indigo-600 hover:text-indigo-800 font-medium text-xs bg-indigo-50 hover:bg-indigo-100 px-3 py-1 rounded-md cursor-pointer"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-lg border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Order #{selectedOrder.id}</h3>
                <p className="text-xs text-slate-400">{formatDate(selectedOrder.created_at)}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Close"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            <div className="space-y-2 max-h-[320px] overflow-y-auto border-t border-b border-slate-100 py-3">
              {selectedOrder.items.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <div>
                    <div className="font-semibold text-slate-700">{item.product_name}</div>
                    <div className="text-xs text-slate-400">
                      {item.sku || 'No SKU'} · ${item.price.toFixed(2)} x {item.quantity}
                    </div>
                  </div>
                  <div className="font-bold text-slate-800">${(item.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center text-lg font-bold pt-4">
              <span>Total:</span>
              <span className="text-indigo-600">${selectedOrder.total.toFixed(2)}</span>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-4">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-sm text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg text-sm cursor-pointer"
              >
                🖨️ Reprint
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedOrder && (
        <div id="printable-receipt" className="hidden print:block">
          <div className="text-center font-bold text-base mb-1">INVENTORY POS STORE</div>
          <div className="text-center text-xs border-b border-black pb-2 mb-2">
            Order #{selectedOrder.id} · {formatDate(selectedOrder.created_at)}
          </div>
          <div className="border-b border-dashed border-black pb-2 mb-2">
            {selectedOrder.items.map((item) => (
              <div key={item.id} className="mb-1">
                <div className="font-bold">{item.product_name}</div>
                <div className="flex justify-between text-xs">
                  <span>{item.quantity} x ${item.price.toFixed(2)}</span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between font-bold text-sm">
            <span>TOTAL:</span>
            <span>${selectedOrder.total.toFixed(2)}</span>
          </div>
        </div>
      )}
    </div>
  )
}