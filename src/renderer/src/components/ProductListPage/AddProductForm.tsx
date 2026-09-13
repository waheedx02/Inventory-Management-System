import type { FormEvent } from 'react'
import type { Category, NewProduct } from './types'

interface AddProductFormProps {
  newProduct: NewProduct
  categories: Category[]
  selectedCategory: string
  onProductChange: (product: NewProduct) => void
  onCategoryChange: (categoryId: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function AddProductForm({
  newProduct,
  categories,
  selectedCategory,
  onProductChange,
  onCategoryChange,
  onSubmit
}: AddProductFormProps): JSX.Element {
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
      <h3 className="text-lg font-bold mb-4 text-slate-800">Add New Product</h3>

      <form onSubmit={onSubmit} className="grid grid-cols-6 gap-3">
        <input
          type="text"
          placeholder="Product Name"
          value={newProduct.name}
          onChange={(e) => onProductChange({ ...newProduct, name: e.target.value })}
          required
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-hidden focus:ring-2 focus:ring-indigo-500"
        />

        <select
          value={selectedCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white outline-hidden focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">No Category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="SKU"
          value={newProduct.sku}
          onChange={(e) => onProductChange({ ...newProduct, sku: e.target.value })}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-hidden focus:ring-2 focus:ring-indigo-500"
        />

        <input
          type="number"
          step="0.01"
          placeholder="Price ($)"
          value={newProduct.price}
          onChange={(e) => onProductChange({ ...newProduct, price: e.target.value })}
          required
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-hidden focus:ring-2 focus:ring-indigo-500"
        />

        <input
          type="number"
          placeholder="Quantity"
          value={newProduct.quantity}
          onChange={(e) => onProductChange({ ...newProduct, quantity: e.target.value })}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-hidden focus:ring-2 focus:ring-indigo-500"
        />

        <button
          type="submit"
          className="bg-indigo-600 text-white font-medium py-2 rounded-lg hover:bg-indigo-700 transition-colors cursor-pointer"
        >
          Save Product
        </button>
      </form>
    </div>
  )
}
