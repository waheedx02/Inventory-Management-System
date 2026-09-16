import { Plus, Trash2 } from 'lucide-react'
import ProductSelect from './ProductSelect'
import type { Product } from '../ProductListPage/types'
import type { ReceiveStockItem } from './types'

interface PurchaseItemsTableProps {
  products: Product[]
  items: ReceiveStockItem[]
  onChange: (items: ReceiveStockItem[]) => void
  disabled?: boolean
}

export function PurchaseItemsTable({
  products,
  items,
  onChange,
  disabled = false
}: PurchaseItemsTableProps): JSX.Element {
  const selectedProductIds = items.map((item) => item.productId)

  const addItem = (): void => {
    onChange([
      ...items,
      {
        productId: 0,
        productName: '',
        sku: null,
        currentStock: 0,
        quantity: 1,
        costPrice: 0
      }
    ])
  }

  const removeItem = (index: number): void => {
    onChange(items.filter((_, itemIndex) => itemIndex !== index))
  }

  const updateItem = (
    index: number,
    updates: Partial<ReceiveStockItem>
  ): void => {
    onChange(
      items.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, ...updates }
          : item
      )
    )
  }

  const selectProduct = (
    index: number,
    productId: number | null
  ): void => {
    if (!productId) {
      updateItem(index, {
        productId: 0,
        productName: '',
        sku: null,
        currentStock: 0
      })
      return
    }

    const product = products.find(
      (item) => item.id === productId
    )

    if (!product) {
      return
    }

    updateItem(index, {
      productId: product.id,
      productName: product.name,
      sku: product.sku ?? null,
      currentStock: product.quantity
    })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">
            Products
          </h2>

          <p className="text-xs text-slate-500 mt-1">
            Add the products received from this supplier.
          </p>
        </div>

        <button
          type="button"
          onClick={addItem}
          disabled={disabled}
          className="inline-flex items-center gap-2 h-9 px-3 rounded-lg bg-slate-800 text-white text-sm font-medium hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <Plus size={16} />
          Add Product
        </button>
      </div>

      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px]">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">
                  Product
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase w-32">
                  Current Stock
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase w-28">
                  Quantity
                </th>

                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase w-36">
                  Cost Price
                </th>

                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase w-36">
                  Total
                </th>

                <th className="w-12" />
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center"
                  >
                    <div className="text-sm text-slate-500">
                      No products added yet.
                    </div>

                    <button
                      type="button"
                      onClick={addItem}
                      disabled={disabled}
                      className="mt-3 text-sm font-medium text-slate-700 hover:text-slate-900 cursor-pointer"
                    >
                      + Add your first product
                    </button>
                  </td>
                </tr>
              ) : (
                items.map((item, index) => {
                  const otherSelectedIds =
                    selectedProductIds.filter(
                      (_, itemIndex) => itemIndex !== index
                    )

                  const lineTotal =
                    item.quantity * item.costPrice

                  return (
                    <tr key={index}>
                      <td className="px-4 py-3">
                        <ProductSelect
                          products={products}
                          value={
                            item.productId > 0
                              ? item.productId
                              : null
                          }
                          onChange={(productId) =>
                            selectProduct(index, productId)
                          }
                          disabled={disabled}
                          excludeIds={otherSelectedIds}
                        />

                        {item.sku && (
                          <div className="mt-1 text-xs text-slate-400">
                            SKU: {item.sku}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <span className="text-sm text-slate-600">
                          {item.productId > 0
                            ? item.currentStock
                            : '—'}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={item.quantity}
                          onChange={(event) =>
                            updateItem(index, {
                              quantity: Math.max(
                                1,
                                Number(event.target.value) || 0
                              )
                            })
                          }
                          disabled={
                            disabled || item.productId === 0
                          }
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100 disabled:bg-slate-50"
                        />
                      </td>

                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.costPrice}
                          onChange={(event) =>
                            updateItem(index, {
                              costPrice: Math.max(
                                0,
                                Number(event.target.value) || 0
                              )
                            })
                          }
                          disabled={
                            disabled || item.productId === 0
                          }
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100 disabled:bg-slate-50"
                        />
                      </td>

                      <td className="px-4 py-3 text-right">
                        <span className="text-sm font-medium text-slate-800">
                          {lineTotal.toFixed(2)}
                        </span>
                      </td>

                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          disabled={disabled}
                          aria-label="Remove product"
                          className="shrink-0 w-7 h-7 flex items-center justify-center rounded-md text-red-400 bg-red-50 hover:bg-red-100 hover:text-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default PurchaseItemsTable