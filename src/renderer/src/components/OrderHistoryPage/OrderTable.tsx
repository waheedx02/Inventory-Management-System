import {
  Eye,
  Receipt
} from 'lucide-react'

import type { OrderSummary } from './types'

interface OrderTableProps {
  orders: OrderSummary[]
  onViewOrder: (order: OrderSummary) => void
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

export function OrderTable({
  orders,
  onViewOrder
}: OrderTableProps): JSX.Element {
  if (orders.length === 0) {
    return (
      <div className="px-6 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
          <Receipt
            size={22}
            className="text-slate-400"
          />
        </div>

        <h3 className="mt-4 text-sm font-semibold text-slate-700">
          No sales found
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Completed sales will appear here.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px]">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/70">
            <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500">
              Order
            </th>

            <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500">
              Date
            </th>

            <th className="px-5 py-3 text-center text-xs font-semibold text-slate-500">
              Items
            </th>

            <th className="px-5 py-3 text-right text-xs font-semibold text-slate-500">
              Total
            </th>

            <th className="px-5 py-3 text-center text-xs font-semibold text-slate-500">
              Receipt
            </th>

            <th className="px-5 py-3 text-right text-xs font-semibold text-slate-500">
              Action
            </th>
          </tr>
        </thead>

        <tbody>
          {orders.map((order) => (
            <tr
              key={order.id}
              className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/60 transition-colors"
            >
              <td className="px-5 py-4">
                <span className="font-mono text-sm font-semibold text-slate-700">
                  #{order.id}
                </span>
              </td>

              <td className="px-5 py-4">
                <span className="text-sm text-slate-600">
                  {formatDate(order.created_at)}
                </span>
              </td>

              <td className="px-5 py-4 text-center">
                <span className="text-sm text-slate-600">
                  {order.item_count}
                </span>
              </td>

              <td className="px-5 py-4 text-right">
                <span className="text-sm font-semibold text-slate-800">
                  ${order.total.toFixed(2)}
                </span>
              </td>

              <td className="px-5 py-4 text-center">
                {order.printed ? (
                  <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    Printed
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-500">
                    Not printed
                  </span>
                )}
              </td>

              <td className="px-5 py-4 text-right">
                <button
                  type="button"
                  onClick={() => onViewOrder(order)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer"
                >
                  <Eye size={14} />
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default OrderTable