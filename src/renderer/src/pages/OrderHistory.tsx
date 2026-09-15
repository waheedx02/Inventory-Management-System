import {
  useEffect,
  useMemo,
  useState
} from 'react'

import {
  RefreshCw,
  ShoppingCart
} from 'lucide-react'

import OrderSearch from '../components/OrderHistoryPage/OrderSearch'
import OrderFilters from '../components/OrderHistoryPage/OrderFilters'
import OrderTable from '../components/OrderHistoryPage/OrderTable'
import OrderDetailsModal from '../components/OrderHistoryPage/OrderDetailsModal'

import type {
  DateFilter,
  OrderDetail,
  OrderSummary
} from '../components/OrderHistoryPage/types'

function getDateString(date: Date): string {
  const year = date.getFullYear()
  const month = String(
    date.getMonth() + 1
  ).padStart(2, '0')
  const day = String(
    date.getDate()
  ).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function OrderHistory(): JSX.Element {
  const [orders, setOrders] = useState<OrderSummary[]>([])
  const [selectedOrder, setSelectedOrder] =
    useState<OrderDetail | null>(null)

  const [searchQuery, setSearchQuery] =
    useState('')

  const [dateFilter, setDateFilter] =
    useState<DateFilter>('today')

  const [startDate, setStartDate] =
    useState('')

  const [endDate, setEndDate] =
    useState('')

  const [loading, setLoading] =
    useState(true)

  const [refreshing, setRefreshing] =
    useState(false)

  const [detailsLoading, setDetailsLoading] =
    useState(false)

  const [error, setError] =
    useState('')

  const loadOrders = async (
    showLoading = true
  ): Promise<void> => {
    try {
      if (showLoading) {
        setLoading(true)
      }

      setError('')

      const data =
        await window.api.orders.getAll()

      setOrders(data)
    } catch (err) {
      console.error(
        'Failed to load orders:',
        err
      )

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load order history.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadOrders()
  }, [])

  const handleRefresh = async (): Promise<void> => {
    setRefreshing(true)

    try {
      await loadOrders(false)
    } finally {
      setRefreshing(false)
    }
  }

  const openOrder = async (
    order: OrderSummary
  ): Promise<void> => {
    setDetailsLoading(true)

    setSelectedOrder({
      ...order,
      items: []
    })

    try {
      const data =
        await window.api.orders.getById(
          order.id
        )

      if (!data) {
        throw new Error(
          'Order details could not be found.'
        )
      }

      setSelectedOrder(data)
    } catch (err) {
      console.error(
        'Failed to load order:',
        err
      )

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load order details.'
      )

      setSelectedOrder(null)
    } finally {
      setDetailsLoading(false)
    }
  }

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      !searchQuery.trim() ||
      String(order.id).includes(searchQuery.trim())

    if (!matchesSearch) {
      return false
    }

    const orderDate = new Date(order.created_at)

    switch (dateFilter) {
      case 'today': {
        const start = new Date()
        start.setHours(0, 0, 0, 0)

        const end = new Date(start)
        end.setDate(end.getDate() + 1)

        return orderDate >= start && orderDate < end
      }

      case 'yesterday': {
        const end = new Date()
        end.setHours(0, 0, 0, 0)

        const start = new Date(end)
        start.setDate(start.getDate() - 1)

        return orderDate >= start && orderDate < end
      }

      case '7days': {
        const end = new Date()
        end.setHours(0, 0, 0, 0)
        end.setDate(end.getDate() + 1)

        const start = new Date(end)
        start.setDate(start.getDate() - 7)

        return orderDate >= start && orderDate < end
      }

      case '30days': {
        const end = new Date()
        end.setHours(0, 0, 0, 0)
        end.setDate(end.getDate() + 1)

        const start = new Date(end)
        start.setDate(start.getDate() - 30)

        return orderDate >= start && orderDate < end
      }

      case 'month': {
        const start = new Date()
        start.setHours(0, 0, 0, 0)
        start.setDate(1)

        const end = new Date(start)
        end.setMonth(end.getMonth() + 1)

        return orderDate >= start && orderDate < end
      }

      case 'custom': {
        if (!startDate || !endDate) {
          return true
        }

        const start = new Date(`${startDate}T00:00:00`)

        const end = new Date(`${endDate}T00:00:00`)
        end.setDate(end.getDate() + 1)

        return orderDate >= start && orderDate < end
      }

      case 'all':
      default:
        return true
    }
  })

  const totalSales = filteredOrders.reduce(
    (sum, order) => sum + order.total,
    0
  )

  const totalItems = useMemo(() => {
    return filteredOrders.reduce(
      (sum, order) =>
        sum + order.item_count,
      0
    )
  }, [filteredOrders])

  const totalOrders = filteredOrders.length

  const averageOrderValue =
    totalOrders > 0 ? totalSales / totalOrders : 0

  const hasFilters =
    Boolean(
      searchQuery ||
      dateFilter !== 'all'
    )

  const clearFilters = (): void => {
    setSearchQuery('')
    setDateFilter('all')
    setStartDate('')
    setEndDate('')
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
              <ShoppingCart
                size={19}
                className="text-slate-600"
              />
            </div>

            <h1 className="text-xl font-semibold text-slate-800">
              Order History
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            View completed sales, order details, and receipts.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            void handleRefresh()
          }
          disabled={refreshing}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-60 transition-colors cursor-pointer"
        >
          <RefreshCw
            size={16}
            className={
              refreshing
                ? 'animate-spin'
                : ''
            }
          />

          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm text-red-700">
            {error}
          </p>

          <button
            type="button"
            onClick={() =>
              setError('')
            }
            className="text-xs font-medium text-red-600 hover:text-red-800 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">Total Sales</p>
          <p className="mt-1 text-2xl font-semibold text-slate-800">
            ${totalSales.toFixed(2)}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">Orders</p>
          <p className="mt-1 text-2xl font-semibold text-slate-800">
            {totalOrders}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-sm text-slate-500">Average Order</p>
          <p className="mt-1 text-2xl font-semibold text-slate-800">
            ${averageOrderValue.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Main Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Filters */}
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center">
          <OrderSearch
            value={searchQuery}
            onChange={setSearchQuery}
          />

          <OrderFilters
            dateFilter={dateFilter}
            startDate={startDate}
            endDate={endDate}
            onDateFilterChange={
              setDateFilter
            }
            onStartDateChange={
              setStartDate
            }
            onEndDateChange={
              setEndDate
            }
          />
        </div>

        {/* Results */}
        {!loading && (
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
            <p className="text-xs text-slate-500">
              Showing{' '}
              <span className="font-medium text-slate-700">
                {filteredOrders.length}
              </span>{' '}
              {filteredOrders.length === 1
                ? 'order'
                : 'orders'}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Table */}
        {loading ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm text-slate-500">
              Loading order history...
            </p>
          </div>
        ) : (
          <OrderTable
            orders={filteredOrders}
            onViewOrder={(order) =>
              void openOrder(order)
            }
          />
        )}
      </div>

      {/* Details */}
      <OrderDetailsModal
        order={selectedOrder}
        isLoading={detailsLoading}
        onClose={() =>
          setSelectedOrder(null)
        }
      />

      {/* Printable receipt */}
      {selectedOrder && (
        <div
          id="printable-receipt"
          className="hidden print:block"
        >
          <div className="text-center font-bold text-base mb-1">
            INVENTORY POS STORE
          </div>

          <div className="text-center text-xs border-b border-black pb-2 mb-2">
            Order #{selectedOrder.id} ·{' '}
            {new Date(
              selectedOrder.created_at
            ).toLocaleString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: 'numeric',
              minute: '2-digit'
            })}
          </div>

          <div className="border-b border-dashed border-black pb-2 mb-2">
            {selectedOrder.items.map(
              (item) => (
                <div
                  key={item.id}
                  className="mb-1"
                >
                  <div className="font-bold">
                    {item.product_name}
                  </div>

                  <div className="flex justify-between text-xs">
                    <span>
                      {item.quantity} x $
                      {item.price.toFixed(
                        2
                      )}
                    </span>

                    <span>
                      $
                      {(
                        item.price *
                        item.quantity
                      ).toFixed(2)}
                    </span>
                  </div>
                </div>
              )
            )}
          </div>

          <div className="flex justify-between font-bold text-sm">
            <span>TOTAL:</span>

            <span>
              $
              {selectedOrder.total.toFixed(
                2
              )}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

export default OrderHistory