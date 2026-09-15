import {
  CalendarDays,
  CreditCard,
  Package,
  X
} from 'lucide-react'
import type { PurchaseDetails } from './types'

interface PurchaseDetailsModalProps {
  purchase: PurchaseDetails | null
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

function getStatusClasses(
  status: PurchaseDetails['payment_status']
): string {
  switch (status) {
    case 'PAID':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200'

    case 'PARTIAL':
      return 'bg-amber-50 text-amber-700 border-amber-200'

    case 'UNPAID':
      return 'bg-red-50 text-red-700 border-red-200'

    default:
      return 'bg-slate-50 text-slate-600 border-slate-200'
  }
}

function getStatusLabel(
  status: PurchaseDetails['payment_status']
): string {
  switch (status) {
    case 'PAID':
      return 'Paid'

    case 'PARTIAL':
      return 'Partial'

    case 'UNPAID':
      return 'Unpaid'

    default:
      return status
  }
}

export function PurchaseDetailsModal({
  purchase,
  isLoading,
  onClose
}: PurchaseDetailsModalProps): JSX.Element | null {
  if (!purchase) {
    return null
  }

  const outstanding = Math.max(
    0,
    purchase.total - purchase.paid_amount
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <p className="text-xs font-medium text-slate-400">
              Purchase
            </p>

            <h2 className="mt-0.5 text-lg font-semibold text-slate-800">
              #{purchase.id}
            </h2>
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

        <div className="max-h-[calc(90vh-73px)] overflow-y-auto">
          {isLoading ? (
            <div className="px-6 py-16 text-center">
              <p className="text-sm text-slate-500">
                Loading purchase details...
              </p>
            </div>
          ) : (
            <div className="p-6">
              {/* Purchase information */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Package size={16} />

                    <span className="text-xs font-medium">
                      Supplier
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-semibold text-slate-800">
                    {purchase.supplier_name}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center gap-2 text-slate-400">
                    <CalendarDays size={16} />

                    <span className="text-xs font-medium">
                      Date
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-semibold text-slate-800">
                    {formatDate(purchase.created_at)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center gap-2 text-slate-400">
                    <CreditCard size={16} />

                    <span className="text-xs font-medium">
                      Payment
                    </span>
                  </div>

                  <span
                    className={`mt-2 inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusClasses(
                      purchase.payment_status
                    )}`}
                  >
                    {getStatusLabel(
                      purchase.payment_status
                    )}
                  </span>
                </div>
              </div>

              {/* Items */}
              <div className="mt-6">
                <h3 className="mb-3 text-sm font-semibold text-slate-800">
                  Products Received
                </h3>

                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full min-w-[650px]">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500">
                          Product
                        </th>

                        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500">
                          SKU
                        </th>

                        <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">
                          Quantity
                        </th>

                        <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">
                          Cost Price
                        </th>

                        <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">
                          Total
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {purchase.items.map((item) => (
                        <tr
                          key={item.id}
                          className="border-b border-slate-100 last:border-b-0"
                        >
                          <td className="px-4 py-3">
                            <span className="text-sm font-medium text-slate-700">
                              {item.product_name}
                            </span>
                          </td>

                          <td className="px-4 py-3">
                            <span className="text-sm text-slate-500">
                              {item.sku || '—'}
                            </span>
                          </td>

                          <td className="px-4 py-3 text-right">
                            <span className="text-sm text-slate-600">
                              {item.quantity}
                            </span>
                          </td>

                          <td className="px-4 py-3 text-right">
                            <span className="text-sm text-slate-600">
                              {item.cost_price.toFixed(2)}
                            </span>
                          </td>

                          <td className="px-4 py-3 text-right">
                            <span className="text-sm font-medium text-slate-800">
                              {item.total.toFixed(2)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Payment summary */}
              <div className="mt-6 flex justify-end">
                <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex justify-between py-1.5">
                    <span className="text-sm text-slate-500">
                      Purchase Total
                    </span>

                    <span className="text-sm font-semibold text-slate-800">
                      {purchase.total.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex justify-between py-1.5">
                    <span className="text-sm text-slate-500">
                      Paid Amount
                    </span>

                    <span className="text-sm text-slate-700">
                      {purchase.paid_amount.toFixed(2)}
                    </span>
                  </div>

                  <div className="my-2 border-t border-slate-200" />

                  <div className="flex justify-between py-1.5">
                    <span className="text-sm font-medium text-slate-600">
                      Outstanding
                    </span>

                    <span
                      className={
                        outstanding > 0
                          ? 'text-sm font-semibold text-amber-600'
                          : 'text-sm font-semibold text-emerald-600'
                      }
                    >
                      {outstanding.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {purchase.notes && (
                <div className="mt-6">
                  <h3 className="mb-2 text-sm font-semibold text-slate-800">
                    Notes
                  </h3>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <p className="whitespace-pre-wrap text-sm text-slate-600">
                      {purchase.notes}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PurchaseDetailsModal