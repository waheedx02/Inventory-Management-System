interface PurchaseSummaryProps {
  total: number
}

export function PurchaseSummary({
  total
}: PurchaseSummaryProps): JSX.Element {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
      <div>
        <p className="text-xs text-slate-500">
          Purchase Total
        </p>

        <p className="mt-1 text-2xl font-semibold text-slate-800">
          {total.toFixed(2)}
        </p>
      </div>
    </div>
  )
}

export default PurchaseSummary