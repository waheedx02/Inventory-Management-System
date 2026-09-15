import type { Supplier } from '../SuppliersPage/types'
import type { PaymentStatus } from './types'

interface PurchaseFiltersProps {
  suppliers: Supplier[]
  supplierId: string
  paymentStatus: '' | PaymentStatus
  onSupplierChange: (value: string) => void
  onPaymentStatusChange: (
    value: '' | PaymentStatus
  ) => void
}

export function PurchaseFilters({
  suppliers,
  supplierId,
  paymentStatus,
  onSupplierChange,
  onPaymentStatusChange
}: PurchaseFiltersProps): JSX.Element {
  return (
    <div className="flex flex-wrap gap-3">
      <select
        value={supplierId}
        onChange={(event) =>
          onSupplierChange(event.target.value)
        }
        className="h-10 min-w-[180px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
      >
        <option value="">All suppliers</option>

        {suppliers.map((supplier) => (
          <option
            key={supplier.id}
            value={supplier.id}
          >
            {supplier.name}
          </option>
        ))}
      </select>

      <select
        value={paymentStatus}
        onChange={(event) =>
          onPaymentStatusChange(
            event.target.value as '' | PaymentStatus
          )
        }
        className="h-10 min-w-[160px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
      >
        <option value="">All statuses</option>
        <option value="PAID">Paid</option>
        <option value="PARTIAL">Partial</option>
        <option value="UNPAID">Unpaid</option>
      </select>
    </div>
  )
}

export default PurchaseFilters