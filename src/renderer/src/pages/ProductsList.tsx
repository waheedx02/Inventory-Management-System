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

export function ProductsList(): JSX.Element {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  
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
      // Explicitly construct the payload to match the SQLite @parameters exactly
      const payload = {
        id: editingProduct.id,
        name: editingProduct.name,
        sku: editingProduct.sku || '',
        category_id: editingProduct.category_id || null,
        price: Number(editingProduct.price),
        quantity: Number(editingProduct.quantity),
        // min_stock_level: editingProduct.min_stock_level || 5 // Ensure this is never undefined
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

    // Reset both product fields and selected category dropdown
    setNewProduct({ name: '', sku: '', price: '', quantity: '' })
    setSelectedCategory('')
    loadProducts()
  }

  const handleDelete = async (id: number) => {
    await window.api.products.delete(id)
    loadProducts()
  }

  return (
    <div className="space-y-6">
      {/* Form Section */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <h3 className="text-lg font-bold mb-4 text-slate-800">Add New Product</h3>
        {/* Adjusted grid to grid-cols-6 to properly align all 6 items in one row */}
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

      {/* Table Section */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Category</th>
              <th className="p-4">SKU</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="p-4 font-semibold text-slate-800">{p.name}</td>
                <td className="p-4 text-slate-600">{p.category_name || 'Uncategorized'}</td>
                <td className="p-4 font-mono text-xs text-slate-500">{p.sku || '-'}</td>
                <td className="p-4 font-medium">${(p.price ?? 0).toFixed(2)}</td>
                <td className="p-4">{p.quantity}</td>
                <td className="p-4 text-right space-x-2">
                  <button
                    onClick={() => setEditingProduct(p)}
                    className="text-indigo-600 hover:text-indigo-800 font-medium text-xs bg-indigo-50 hover:bg-indigo-100 px-3 py-1 rounded-md cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="text-red-500 hover:text-red-700 font-medium text-xs bg-red-50 hover:bg-red-100 px-3 py-1 rounded-md cursor-pointer"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Product Modal */}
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
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) || 0 })
                    }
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