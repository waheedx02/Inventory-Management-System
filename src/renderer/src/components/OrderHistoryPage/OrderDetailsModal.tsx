import {
  CalendarDays,
  Printer,
  Receipt,
  X
} from 'lucide-react'

import type { OrderDetail } from './types'

interface OrderDetailsModalProps {
  order: OrderDetail | null
  isLoading: boolean
  onClose: () => void
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)

  if (Number.isNaN(date.getTime())) {
    return dateString
  }

  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  })
}

export function OrderDetailsModal({
  order,
  isLoading,
  onClose
}: OrderDetailsModalProps): JSX.Element | null {
  if (!order) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                <Receipt
                  size={16}
                  className="text-slate-600"
                />
              </div>

              <h2 className="text-lg font-semibold text-slate-800">
                Order #{order.id}
              </h2>
            </div>

            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
              <CalendarDays size={13} />
              {formatDate(order.created_at)}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <X size={19} />
          </button>
        </div>

        {/* Content */}
        <div className="max-h-[calc(90vh-145px)] overflow-y-auto">
          {isLoading ? (
            <div className="px-6 py-16 text-center">
              <p className="text-sm text-slate-500">
                Loading order details...
              </p>
            </div>
          ) : (
            <div className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    Order Items
                  </h3>

                  <p className="mt-0.5 text-xs text-slate-400">
                    {order.items.length}{' '}
                    {order.items.length === 1
                      ? 'product'
                      : 'products'}
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200">
                <div className="divide-y divide-slate-100">
                  {order.items.map((item) => {
                    const lineTotal =
                      item.price * item.quantity

                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 px-4 py-3.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-700">
                            {item.product_name}
                          </p>

                          <p className="mt-0.5 text-xs text-slate-400">
                            {item.sku || 'No SKU'} ·{' '}
                            {item.quantity} × $
                            {item.price.toFixed(2)}
                          </p>
                        </div>

                        <p className="shrink-0 text-sm font-semibold text-slate-800">
                          ${lineTotal.toFixed(2)}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Total */}
              <div className="mt-5 rounded-xl bg-slate-50 border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600">
                    Total
                  </span>

                  <span className="text-xl font-semibold text-slate-800">
                    ${order.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Close
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            disabled={isLoading}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-800 px-4 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Printer size={16} />
            Reprint
          </button>
        </div>
      </div>
    </div>
  )
}

export default OrderDetailsModal