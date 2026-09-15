import type { PaymentStatus } from './types'

interface PaymentSectionProps {
  total: number
  paymentStatus: PaymentStatus
  paidAmount: number
  onStatusChange: (status: PaymentStatus) => void
  onPaidAmountChange: (amount: number) => void
  disabled?: boolean
}

export function PaymentSection({
  total,
  paymentStatus,
  paidAmount,
  onStatusChange,
  onPaidAmountChange,
  disabled = false
}: PaymentSectionProps): JSX.Element {
  const outstanding = Math.max(
    0,
    total - paidAmount
  )

  const handleStatusChange = (
    status: PaymentStatus
  ): void => {
    onStatusChange(status)

    if (status === 'PAID') {
      onPaidAmountChange(total)
    }

    if (status === 'UNPAID') {
      onPaidAmountChange(0)
    }
  }

  return (
    <div className="border-t border-slate-200 pt-6">
      <h2 className="text-sm font-semibold text-slate-800">
        Payment
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Payment Status
          </label>

          <select
            value={paymentStatus}
            onChange={(event) =>
              handleStatusChange(
                event.target.value as PaymentStatus
              )
            }
            disabled={disabled}
            className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
          >
            <option value="PAID">Paid</option>
            <option value="PARTIAL">Partial</option>
            <option value="UNPAID">Unpaid</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Paid Amount
          </label>

          <input
            type="number"
            min="0"
            max={total}
            step="0.01"
            value={paidAmount}
            onChange={(event) =>
              onPaidAmountChange(
                Math.max(
                  0,
                  Math.min(
                    total,
                    Number(event.target.value) || 0
                  )
                )
              )
            }
            disabled={
              disabled ||
              paymentStatus !== 'PARTIAL'
            }
            className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100 disabled:bg-slate-50 disabled:text-slate-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Outstanding
          </label>

          <div className="h-11 flex items-center px-3 rounded-lg bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700">
            {outstanding.toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  )
}

export default PaymentSection