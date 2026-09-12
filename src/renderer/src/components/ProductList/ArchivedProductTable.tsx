import type { Product } from './types'

interface ArchivedProductTableProps {
  products: Product[]
  onRestore: (id: number) => void
}

export function ArchivedProductTable({
  products,
  onRestore
}: ArchivedProductTableProps): JSX.Element {
  return (
    <>
      <div className="px-5 py-4 bg-amber-50 border-b border-amber-100">
        <p className="text-sm text-amber-800">
          Archived products are hidden from POS and normal inventory views. Their order history is preserved.
        </p>
      </div>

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
            No archived products.
          </div>
        ) : (
          products.map((product) => (
            <div
              key={product.id}
              className="grid grid-cols-[2.5fr_1fr_1fr_1fr_auto] gap-4 items-center px-5 py-3.5 bg-slate-50/40"
            >
              <div className="min-w-0">
                <p className="font-semibold text-slate-700 truncate">{product.name}</p>
                <p className="text-xs font-mono text-slate-400 mt-0.5">
                  {product.sku || 'No SKU'}
                </p>
              </div>

              <div>
                <span className="inline-block px-2.5 py-1 rounded-md bg-slate-100 text-slate-500 text-xs font-medium">
                  {product.category_name || 'Uncategorized'}
                </span>
              </div>

              <div className="font-semibold text-slate-600">
                ${(product.price ?? 0).toFixed(2)}
              </div>
              <div className="font-semibold text-slate-600">{product.quantity}</div>

              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => onRestore(product.id)}
                  className="text-emerald-600 hover:text-emerald-700 font-medium text-xs bg-emerald-50 hover:bg-emerald-100 px-3 py-1 rounded-md cursor-pointer"
                >
                  Restore
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  )
}
