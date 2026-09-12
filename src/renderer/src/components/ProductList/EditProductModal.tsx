import type { FormEvent } from 'react'
import type { Category, Product } from './types'

interface EditProductModalProps {
  product: Product | null
  categories: Category[]
  onProductChange: (product: Product) => void
  onCancel: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function EditProductModal({
  product,
  categories,
  onProductChange,
  onCancel,
  onSubmit
}: EditProductModalProps): JSX.Element | null {
  if (!product) return null

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-lg border border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Edit Product</h3>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Product Name</label>
            <input
              type="text"
              value={product.name}
              onChange={(event) => onProductChange({ ...product, name: event.target.value })}
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
              <select
                value={product.category_id ?? ''}
                onChange={(event) =>
                  onProductChange({
                    ...product,
                    category_id: event.target.value ? parseInt(event.target.value, 10) : null
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="">No Category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">SKU</label>
              <input
                type="text"
                value={product.sku || ''}
                onChange={(event) => onProductChange({ ...product, sku: event.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Price ($)</label>
              <input
                type="number"
                step="0.01"
                value={product.price}
                onChange={(event) =>
                  onProductChange({ ...product, price: parseFloat(event.target.value) || 0 })
                }
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Quantity</label>
              <input
                type="number"
                value={product.quantity}
                onChange={(event) =>
                  onProductChange({
                    ...product,
                    quantity: parseInt(event.target.value, 10) || 0
                  })
                }
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg text-sm cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
