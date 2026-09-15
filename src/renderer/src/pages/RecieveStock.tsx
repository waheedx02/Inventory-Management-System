import { useEffect, useState } from 'react'
import { ArrowLeft, Check, Loader2 } from 'lucide-react'

import SupplierSelect from '../components/RecieveStockPage/SupplierSelect'
import PurchaseItemsTable from '../components/RecieveStockPage/PurchaseItemsTable'
import PaymentSection from '../components/RecieveStockPage/PaymentSection'
import PurchaseSummary from '../components/RecieveStockPage/PurchaseSummary'

import type { Supplier } from '../components/SuppliersPage/types'
import type { Product } from '../components/ProductListPage/types'
import type {
  PaymentStatus,
  ReceiveStockItem
} from '../components/RecieveStockPage/types'
import { FiFileText } from 'react-icons/fi'

interface ReceiveStockProps {
  onCancel?: () => void
  onSuccess?: () => void
}

export function ReceiveStock({
  onCancel,
  onSuccess
}: ReceiveStockProps): JSX.Element {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [products, setProducts] = useState<Product[]>([])

  const [supplierId, setSupplierId] =
    useState<number | null>(null)

  const [items, setItems] = useState<ReceiveStockItem[]>([])

  const [paymentStatus, setPaymentStatus] =
    useState<PaymentStatus>('PAID')

  const [paidAmount, setPaidAmount] =
    useState(0)

  const [notes, setNotes] = useState('')

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  const [success, setSuccess] = useState('')

  useEffect(() => {
    const loadData = async (): Promise<void> => {
      try {
        setIsLoading(true)

        const [
          supplierData,
          productData
        ] = await Promise.all([
          window.api.suppliers.getAll(),
          window.api.products.getAll()
        ])

        setSuppliers(supplierData)
        setProducts(productData)
      } catch (err) {
        console.error(
          'Failed to load receive stock data:',
          err
        )

        setError(
          'Failed to load suppliers and products.'
        )
      } finally {
        setIsLoading(false)
      }
    }

    void loadData()
  }, [])

  const total = items.reduce(
    (sum, item) =>
      sum + item.quantity * item.costPrice,
    0
  )

  useEffect(() => {
    if (paymentStatus === 'PAID') {
      setPaidAmount(total)
    } else if (paymentStatus === 'UNPAID') {
      setPaidAmount(0)
    }
  }, [total, paymentStatus])

  const handleStatusChange = (
    status: PaymentStatus
  ): void => {
    setPaymentStatus(status)

    if (status === 'PAID') {
      setPaidAmount(total)
    } else if (status === 'UNPAID') {
      setPaidAmount(0)
    }
  }

  const handleSubmit = async (): Promise<void> => {
  setError('')
  setSuccess('')

  if (!supplierId) {
    setError('Please select a supplier.')
    return
  }

  if (items.length === 0) {
    setError('Please add at least one product.')
    return
  }

  if (items.some(
    (item) =>
      !Number.isInteger(item.quantity) ||
      item.quantity <= 0 ||
      !Number.isFinite(item.costPrice) ||
      item.costPrice < 0
  )) {
    setError('Please enter valid quantities and cost prices.')
    return
  }

  if (total <= 0) {
    setError('Purchase total must be greater than zero.')
    return
  }

  if (
    paymentStatus === 'PARTIAL' &&
    (paidAmount <= 0 || paidAmount >= total)
  ) {
    setError(
      'For partial payment, paid amount must be greater than zero and less than the total.'
    )
    return
  }

  setIsSaving(true)

  try {
    await window.api.purchases.create({
      supplierId,
      items: items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        costPrice: item.costPrice
      })),
      paymentStatus,
      paidAmount,
      notes
    })

    // Reset form
    setSupplierId(null)
    setItems([])
    setPaymentStatus('PAID')
    setPaidAmount(0)
    setNotes('')

    setSuccess('Stock received successfully.')
    
    onSuccess?.()
  } catch (error) {
    setError(
      error instanceof Error
        ? error.message
        : 'Failed to receive stock.'
    )
  } finally {
    setIsSaving(false)
  }
}

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2
          size={24}
          className="animate-spin text-slate-400"
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <ArrowLeft size={20} />
          </button>
        )}

        <div>
          <div className="flex items-center gap-2">
            <FiFileText
              size={21}
              className="text-slate-600"
            />

            <h1 className="text-2xl font-bold text-slate-800">
              Receive Stock
            </h1>
          </div>

          <p className="text-sm text-slate-500 mt-1">
            Recieved Stock from suppliers and update inventory levels.
          </p>
        </div>
      </div>
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
        <div className="p-6 space-y-7">
          <SupplierSelect
            suppliers={suppliers}
            value={supplierId}
            onChange={setSupplierId}
            disabled={isSaving}
          />

          <PurchaseItemsTable
            products={products}
            items={items}
            onChange={setItems}
            disabled={isSaving}
          />

          <PurchaseSummary total={total} />

          <PaymentSection
            total={total}
            paymentStatus={paymentStatus}
            paidAmount={paidAmount}
            onStatusChange={handleStatusChange}
            onPaidAmountChange={setPaidAmount}
            disabled={paymentStatus !== 'PARTIAL'}
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Notes
            </label>

            <textarea
              value={notes}
              onChange={(event) =>
                setNotes(event.target.value)
              }
              disabled={isSaving}
              rows={3}
              placeholder="Optional notes about this purchase..."
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-700 placeholder:text-slate-400 outline-none resize-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100 disabled:bg-slate-50"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-600">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100">
                <Check
                  size={15}
                  className="text-emerald-600"
                />
              </div>

              <p className="text-sm font-medium text-emerald-700">
                {success}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50 rounded-b-xl">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={isSaving}
              className="h-10 px-4 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={isSaving}
            className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-lg bg-slate-800 text-white text-sm font-medium hover:bg-slate-700 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving && (
              <Loader2
                size={16}
                className="animate-spin"
              />
            )}

            {isSaving
              ? 'Receiving...'
              : 'Receive Stock'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ReceiveStock