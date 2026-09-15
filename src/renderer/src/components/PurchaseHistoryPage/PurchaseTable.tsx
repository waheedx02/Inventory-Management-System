import { Eye, Package } from 'lucide-react'
import type { Purchase } from './types'

interface PurchaseTableProps {
  purchases: Purchase[]
  onViewPurchase: (purchase: Purchase) => void
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)

  if (Number.isNaN(date.getTime())) {
    return dateString
  }

  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

function getStatusClasses(status: Purchase['payment_status']): string {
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
  status: Purchase['payment_status']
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

export function PurchaseTable({
  purchases,
  onViewPurchase
}: PurchaseTableProps): JSX.Element {
  if (purchases.length === 0) {
    return (
      <div className="px-6 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
          <Package
            size={22}
            className="text-slate-400"
          />
        </div>

        <h3 className="mt-4 text-sm font-semibold text-slate-700">
          No purchases found
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Purchase records will appear here after you receive stock.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px]">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/70">
            <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500">
              Purchase
            </th>

            <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500">
              Supplier
            </th>

            <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500">
              Date
            </th>

            <th className="px-5 py-3 text-right text-xs font-semibold text-slate-500">
              Total
            </th>

            <th className="px-5 py-3 text-right text-xs font-semibold text-slate-500">
              Paid
            </th>

            <th className="px-5 py-3 text-right text-xs font-semibold text-slate-500">
              Outstanding
            </th>

            <th className="px-5 py-3 text-center text-xs font-semibold text-slate-500">
              Status
            </th>

            <th className="px-5 py-3 text-right text-xs font-semibold text-slate-500">
              Action
            </th>
          </tr>
        </thead>

        <tbody>
          {purchases.map((purchase) => {
            const outstanding = Math.max(
              0,
              purchase.total - purchase.paid_amount
            )

            return (
              <tr
                key={purchase.id}
                className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/60 transition-colors"
              >
                <td className="px-5 py-4">
                  <span className="font-medium text-slate-800">
                    #{purchase.id}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span className="text-sm text-slate-700">
                    {purchase.supplier_name}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span className="text-sm text-slate-600">
                    {formatDate(purchase.created_at)}
                  </span>
                </td>

                <td className="px-5 py-4 text-right">
                  <span className="text-sm font-medium text-slate-800">
                    {purchase.total.toFixed(2)}
                  </span>
                </td>

                <td className="px-5 py-4 text-right">
                  <span className="text-sm text-slate-600">
                    {purchase.paid_amount.toFixed(2)}
                  </span>
                </td>

                <td className="px-5 py-4 text-right">
                  <span
                    className={
                      outstanding > 0
                        ? 'text-sm font-medium text-amber-600'
                        : 'text-sm text-slate-500'
                    }
                  >
                    {outstanding.toFixed(2)}
                  </span>
                </td>

                <td className="px-5 py-4 text-center">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusClasses(
                      purchase.payment_status
                    )}`}
                  >
                    {getStatusLabel(
                      purchase.payment_status
                    )}
                  </span>
                </td>

                <td className="px-5 py-4 text-right">
                  <button
                    type="button"
                    onClick={() =>
                      onViewPurchase(purchase)
                    }
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer"
                  >
                    <Eye size={14} />
                    View
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default PurchaseTable