import { useEffect, useMemo, useState } from 'react'
import { PackagePlus, RefreshCw } from 'lucide-react'

import PurchaseSearch from '../components/PurchaseHistoryPage/PurchaseSearch'
import PurchaseFilters from '../components/PurchaseHistoryPage/PurchaseFilters'
import PurchaseTable from '../components/PurchaseHistoryPage/PurchaseTable'
import PurchaseDetailsModal from '../components/PurchaseHistoryPage/PurchaseDetailsModal'

import type { Supplier } from '../components/SuppliersPage/types'
import type {
  PaymentStatus,
  Purchase,
  PurchaseDetails
} from '../components/PurchaseHistoryPage/types'

interface PurchaseHistoryProps {
  onReceiveStock?: () => void
}

export function PurchaseHistory({
  onReceiveStock
}: PurchaseHistoryProps): JSX.Element {
  const [purchases, setPurchases] = useState<Purchase[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])

  const [search, setSearch] = useState('')
  const [supplierId, setSupplierId] = useState('')
  const [paymentStatus, setPaymentStatus] = useState<
    '' | PaymentStatus
  >('')

  const [selectedPurchase, setSelectedPurchase] =
    useState<PurchaseDetails | null>(null)

  const [isDetailsLoading, setIsDetailsLoading] =
    useState(false)

  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] =
    useState(false)

  const [error, setError] = useState('')

  const loadData = async (
    showLoading = true
  ): Promise<void> => {
    if (showLoading) {
      setIsLoading(true)
    }

    setError('')

    try {
      const [purchaseData, supplierData] =
        await Promise.all([
          window.api.purchases.getAll(),
          window.api.suppliers.getAll()
        ])

      setPurchases(purchaseData)
      setSuppliers(supplierData)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Failed to load purchase history.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  const handleRefresh = async (): Promise<void> => {
    setIsRefreshing(true)

    try {
      await loadData(false)
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleViewPurchase = async (
    purchase: Purchase
  ): Promise<void> => {
    setSelectedPurchase({
      ...purchase,
      items: []
    })

    setIsDetailsLoading(true)

    try {
      const details =
        await window.api.purchases.getById(
          purchase.id
        )

      if (!details) {
        throw new Error(
          'Purchase details could not be found.'
        )
      }

      setSelectedPurchase(details)
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Failed to load purchase details.'
      )

      setSelectedPurchase(null)
    } finally {
      setIsDetailsLoading(false)
    }
  }

  const filteredPurchases = useMemo(() => {
    const query = search.trim().toLowerCase()

    return purchases.filter((purchase) => {
      const matchesSearch =
        !query ||
        purchase.id.toString().includes(query) ||
        purchase.supplier_name
          .toLowerCase()
          .includes(query) ||
        (purchase.notes || '')
          .toLowerCase()
          .includes(query)

      const matchesSupplier =
        !supplierId ||
        purchase.supplier_id.toString() ===
          supplierId

      const matchesPaymentStatus =
        !paymentStatus ||
        purchase.payment_status === paymentStatus

      return (
        matchesSearch &&
        matchesSupplier &&
        matchesPaymentStatus
      )
    })
  }, [
    purchases,
    search,
    supplierId,
    paymentStatus
  ])

  const totalPurchaseValue = useMemo(() => {
    return filteredPurchases.reduce(
      (sum, purchase) => sum + purchase.total,
      0
    )
  }, [filteredPurchases])

  const totalPaid = useMemo(() => {
    return filteredPurchases.reduce(
      (sum, purchase) => sum + purchase.paid_amount,
      0
    )
  }, [filteredPurchases])

  const totalOutstanding = Math.max(
    0,
    totalPurchaseValue - totalPaid
  )

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
              <PackagePlus
                size={19}
                className="text-slate-600"
              />
            </div>

            <h1 className="text-xl font-semibold text-slate-800">
              Purchase History
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            View your stock purchases and supplier payment history.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={isRefreshing}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-60 transition-colors cursor-pointer"
          >
            <RefreshCw
              size={16}
              className={
                isRefreshing
                  ? 'animate-spin'
                  : ''
              }
            />

            Refresh
          </button>

          {onReceiveStock && (
            <button
              type="button"
              onClick={onReceiveStock}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-800 px-4 text-sm font-medium text-white hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <PackagePlus size={16} />
              Receive Stock
            </button>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm text-red-700">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setError('')}
            className="text-xs font-medium text-red-600 hover:text-red-800 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Purchases
          </p>

          <p className="mt-1 text-xl font-semibold text-slate-800">
            {filteredPurchases.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Purchase Value
          </p>

          <p className="mt-1 text-xl font-semibold text-slate-800">
            {totalPurchaseValue.toFixed(2)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Outstanding
          </p>

          <p
            className={
              totalOutstanding > 0
                ? 'mt-1 text-xl font-semibold text-amber-600'
                : 'mt-1 text-xl font-semibold text-emerald-600'
            }
          >
            {totalOutstanding.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Main Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Search + Filters */}
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 md:flex-row md:items-center">
          <PurchaseSearch
            value={search}
            onChange={setSearch}
          />

          <PurchaseFilters
            suppliers={suppliers}
            supplierId={supplierId}
            paymentStatus={paymentStatus}
            onSupplierChange={setSupplierId}
            onPaymentStatusChange={
              setPaymentStatus
            }
          />
        </div>

        {/* Results info */}
        {!isLoading && (
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
            <p className="text-xs text-slate-500">
              Showing{' '}
              <span className="font-medium text-slate-700">
                {filteredPurchases.length}
              </span>{' '}
              {filteredPurchases.length === 1
                ? 'purchase'
                : 'purchases'}
            </p>

            {(search ||
              supplierId ||
              paymentStatus) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setSupplierId('')
                  setPaymentStatus('')
                }}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Table */}
        {isLoading ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm text-slate-500">
              Loading purchase history...
            </p>
          </div>
        ) : (
          <PurchaseTable
            purchases={filteredPurchases}
            onViewPurchase={(
              purchase
            ) => void handleViewPurchase(purchase)}
          />
        )}
      </div>

      {/* Details Modal */}
      <PurchaseDetailsModal
        purchase={selectedPurchase}
        isLoading={isDetailsLoading}
        onClose={() =>
          setSelectedPurchase(null)
        }
      />
    </div>
  )
}

export default PurchaseHistory