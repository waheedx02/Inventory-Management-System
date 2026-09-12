import { useState, useEffect } from 'react'

interface Product {
  id: number
  name: string
  sku: string
  category_id: number | null
  category_name?: string
  price: number
  quantity: number
}

interface Category {
  id: number
  name: string
}

type EditableField = 'price' | 'quantity'

export function ProductsList(): JSX.Element {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null)

  // Tracks which cell (product id + field) is currently in "click to edit" mode
  const [editingCell, setEditingCell] = useState<{ id: number; field: EditableField } | null>(null)

  const [newProduct, setNewProduct] = useState({
    name: '',
    sku: '',
    price: '',
    quantity: ''
  })

  const loadProducts = async () => {
    try {
      const data = await window.api.products.getAll()
      setProducts(data)
    } catch (err) {
      console.error('Failed to load products:', err)
    }
  }

  const loadCategories = async () => {
    try {
      const data = await window.api.categories.getAll()
      setCategories(data)
    } catch (err) {
      console.error('Failed to load categories:', err)
    }
  }

  useEffect(() => {
    loadProducts()
    loadCategories()
  }, [])

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingProduct) return

    try {
      const payload = {
        id: editingProduct.id,
        name: editingProduct.name,
        sku: editingProduct.sku || '',
        category_id: editingProduct.category_id || null,
        price: Number(editingProduct.price),
        quantity: Number(editingProduct.quantity)
      }

      await window.api.products.update(payload)
      setEditingProduct(null)
      loadProducts()
      loadCategories()
    } catch (error) {
      console.error('Failed to update product:', error)
      alert('Failed to save changes. Check the console for details.')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newProduct.name || !newProduct.price) return

    await window.api.products.add({
      name: newProduct.name,
      sku: newProduct.sku,
      category_id: selectedCategory ? parseInt(selectedCategory, 10) : null,
      price: parseFloat(newProduct.price),
      quantity: parseInt(newProduct.quantity || '0', 10),
      min_stock_level: 5
    })

    setNewProduct({ name: '', sku: '', price: '', quantity: '' })
    setSelectedCategory('')
    loadProducts()
  }

  const handleDelete = async (id: number) => {
    try {
      await window.api.products.delete(id)
      await loadProducts()
    } catch (error) {
      console.error('Failed to delete product:', error)

      const message =
        error instanceof Error
          ? error.message
          : 'Failed to delete product. Please try again.'

      alert(message)
    }
  }

  const confirmDelete = async () => {
    if (!deletingProduct) return

    await handleDelete(deletingProduct.id)
    setDeletingProduct(null)
  }

  // Commits an inline price/quantity edit. Optimistic: updates the UI instantly,
  // then persists in the background — reverts + alerts only if the save fails.
  const commitInlineEdit = async (product: Product, field: EditableField, rawValue: string) => {
    setEditingCell(null)

    const parsed = field === 'price' ? parseFloat(rawValue) : parseInt(rawValue, 10)
    if (Number.isNaN(parsed) || parsed < 0) return
    if (parsed === product[field]) return

    const previousValue = product[field]

    setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, [field]: parsed } : p)))

    try {
      await window.api.products.update({
        id: product.id,
        name: product.name,
        sku: product.sku || '',
        category_id: product.category_id,
        price: field === 'price' ? parsed : product.price,
        quantity: field === 'quantity' ? parsed : product.quantity
      })
    } catch (err) {
      console.error(`Failed to update ${field}:`, err)
      setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, [field]: previousValue } : p)))
      alert(`Failed to save the new ${field}. Please try again.`)
    }
  }

  return (
    <div className="space-y-6">
      {/* Form Section */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <h3 className="text-lg font-bold mb-4 text-slate-800">Add New Product</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-6 gap-3">
          <input
            type="text"
            placeholder="Product Name"
            value={newProduct.name}
            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
            required
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white outline-hidden focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">No Category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="SKU"
            value={newProduct.sku}
            onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="number"
            step="0.01"
            placeholder="Price ($)"
            value={newProduct.price}
            onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
            required
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="number"
            placeholder="Quantity"
            value={newProduct.quantity}
            onChange={(e) => setNewProduct({ ...newProduct, quantity: e.target.value })}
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

      {/* Products column */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="grid grid-cols-[2.5fr_1fr_1fr_1fr_auto] gap-4 px-5 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wide">
          <span>Product</span>
          <span>Category</span>
          <span>Price</span>
          <span>Stock</span>
          <span className="text-right">Actions</span>
        </div>

        <div className="divide-y divide-slate-100">
          {products.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-400">
              No products yet — add one above to get started.
            </div>
          ) : (
            products.map((p) => (
              <div
                key={p.id}
                className="grid grid-cols-[2.5fr_1fr_1fr_1fr_auto] gap-4 items-center px-5 py-3.5 hover:bg-slate-50 transition-colors"
              >
                {/* Product */}
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{p.name}</p>
                  <p className="text-xs font-mono text-slate-400 mt-0.5">{p.sku || 'No SKU'}</p>
                </div>

                {/* Category */}
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-medium">
                    {p.category_name || 'Uncategorized'}
                  </span>
                </div>

                {/* Price — click to edit */}
                <div>
                  {editingCell?.id === p.id && editingCell.field === 'price' ? (
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      autoFocus
                      defaultValue={p.price}
                      onBlur={(e: React.FocusEvent<HTMLInputElement>) => commitInlineEdit(p, 'price', e.target.value)}
                      onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                        if (e.key === 'Enter') e.currentTarget.blur()
                        if (e.key === 'Escape') setEditingCell(null)
                      }}
                      className="w-24 px-2 py-1 border border-indigo-400 rounded-md text-sm font-semibold outline-none ring-2 ring-indigo-100"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditingCell({ id: p.id, field: 'price' })}
                      title="Click to change price"
                      className="group inline-flex items-center gap-1.5 font-semibold text-slate-800 px-2 py-1 -mx-2 rounded-md hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                    >
                      ${(p.price ?? 0).toFixed(2)}
                      <svg
                        className="w-3 h-3 opacity-0 group-hover:opacity-60"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  )}
                </div>

                {/* Stock — click to edit */}
                <div>
                  {editingCell?.id === p.id && editingCell.field === 'quantity' ? (
                    <input
                      type="number"
                      step="1"
                      min="0"
                      autoFocus
                      defaultValue={p.quantity}
                      onBlur={(e: React.FocusEvent<HTMLInputElement>) => commitInlineEdit(p, 'quantity', e.target.value)}
                      onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                        if (e.key === 'Enter') e.currentTarget.blur()
                        if (e.key === 'Escape') setEditingCell(null)
                      }}
                      className="w-20 px-2 py-1 border border-indigo-400 rounded-md text-sm font-semibold outline-none ring-2 ring-indigo-100"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditingCell({ id: p.id, field: 'quantity' })}
                      title="Click to change stock"
                      className={`group inline-flex items-center gap-1.5 font-semibold px-2 py-1 -mx-2 rounded-md hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer ${
                        p.quantity === 0 ? 'text-red-600' : p.quantity <= 5 ? 'text-amber-600' : 'text-slate-800'
                      }`}
                    >
                      {p.quantity}
                      <svg
                        className="w-3 h-3 opacity-0 group-hover:opacity-60"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => setEditingProduct(p)}
                    className="text-indigo-600 hover:text-indigo-800 font-medium text-xs bg-indigo-50 hover:bg-indigo-100 px-3 py-1 rounded-md cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeletingProduct(p)}
                    className="text-red-500 hover:text-red-700 font-medium text-xs bg-red-50 hover:bg-red-100 px-3 py-1 rounded-md cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {deletingProduct && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 px-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDeletingProduct(null)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
            className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden"
          >
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex items-center justify-center w-11 h-11 rounded-full bg-red-50 border border-red-100 shrink-0">
                  <svg
                    className="w-5 h-5 text-red-600"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      d="M12 9v4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 17h.01"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M10.3 3.8 2.6 17a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.8a2 2 0 0 0-3.4 0Z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div className="min-w-0">
                  <h3
                    id="delete-product-title"
                    className="text-lg font-bold text-slate-800"
                  >
                    Delete Product
                  </h3>
                  <p className="text-sm text-slate-500 mt-1 leading-5">
                    Are you sure you want to delete{' '}
                    <span className="font-semibold text-slate-700">
                      {deletingProduct.name}
                    </span>
                    ? This action cannot be undone.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg text-sm transition-colors cursor-pointer"
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Product Modal — still used for name / category / SKU changes */}
      {editingProduct && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-lg border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Edit Product</h3>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Product Name</label>
                <input
                  type="text"
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
                  <select
                    value={editingProduct.category_id ?? ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category_id: e.target.value ? parseInt(e.target.value, 10) : null
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    <option value="">No Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">SKU</label>
                  <input
                    type="text"
                    value={editingProduct.sku || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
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
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) || 0 })}
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Quantity</label>
                  <input
                    type="number"
                    value={editingProduct.quantity}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, quantity: parseInt(e.target.value, 10) || 0 })
                    }
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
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
      )}
    </div>
  )
}