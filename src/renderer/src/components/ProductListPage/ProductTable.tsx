import type { FocusEvent, KeyboardEvent } from 'react'
import type { EditableField, Product } from './types'

interface ProductTableProps {
  products: Product[]
  editingCell: {
    id: number
    field: EditableField
  } | null
  onEditProduct: (product: Product) => void
  onArchiveProduct: (product: Product) => void
  onDeleteProduct: (product: Product) => void
  onStartInlineEdit: (
    id: number,
    field: EditableField
  ) => void
  onCancelInlineEdit: () => void
  onCommitInlineEdit: (
    product: Product,
    field: EditableField,
    rawValue: string
  ) => void
}

function EditIcon(): JSX.Element {
  return (
    <svg
      className="w-3 h-3 opacity-0 group-hover:opacity-60"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function InlineNumberInput({
  product,
  field,
  onBlur,
  onKeyDown
}: {
  product: Product
  field: EditableField
  onBlur: (event: FocusEvent<HTMLInputElement>) => void
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void
}): JSX.Element {
  return (
    <input
      type="number"
      step={field === 'price' ? '0.01' : '1'}
      min="0"
      autoFocus
      defaultValue={product[field]}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
      className={`${
        field === 'price' ? 'w-24' : 'w-20'
      } px-2 py-1 border border-indigo-400 rounded-md text-sm font-semibold outline-none ring-2 ring-indigo-100`}
    />
  )
}

export function ProductTable({
  products,
  editingCell,
  onEditProduct,
  onArchiveProduct,
  onDeleteProduct,
  onStartInlineEdit,
  onCancelInlineEdit,
  onCommitInlineEdit
}: ProductTableProps): JSX.Element {
  return (
    <>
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
          products.map((product) => (
            <div
              key={product.id}
              className="grid grid-cols-[2.5fr_1fr_1fr_1fr_auto] gap-4 items-center px-5 py-3.5 hover:bg-slate-50 transition-colors"
            >
              <div className="min-w-0">
                <p className="font-semibold text-slate-800 truncate">{product.name}</p>
                <p className="text-xs font-mono text-slate-400 mt-0.5">
                  {product.sku || 'No SKU'}
                </p>
              </div>

              <div>
                <span className="inline-block px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-medium">
                  {product.category_name || 'Uncategorized'}
                </span>
              </div>

              <div>
                {editingCell?.id === product.id && editingCell.field === 'price' ? (
                  <InlineNumberInput
                    product={product}
                    field="price"
                    onBlur={(event) => onCommitInlineEdit(product, 'price', event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') event.currentTarget.blur()
                      if (event.key === 'Escape') onCancelInlineEdit()
                    }}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => onStartInlineEdit(product.id, 'price')}
                    title="Click to change price"
                    className="group inline-flex items-center gap-1.5 font-semibold text-slate-800 px-2 py-1 -mx-2 rounded-md hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                  >
                    ${(product.price ?? 0).toFixed(2)}
                    <EditIcon />
                  </button>
                )}
              </div>

              <div>
                {editingCell?.id === product.id && editingCell.field === 'quantity' ? (
                  <InlineNumberInput
                    product={product}
                    field="quantity"
                    onBlur={(event) => onCommitInlineEdit(product, 'quantity', event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') event.currentTarget.blur()
                      if (event.key === 'Escape') onCancelInlineEdit()
                    }}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => onStartInlineEdit(product.id, 'quantity')}
                    title="Click to change stock"
                    className={`group inline-flex items-center gap-1.5 font-semibold px-2 py-1 -mx-2 rounded-md hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer ${
                      product.quantity === 0
                        ? 'text-red-600'
                        : product.quantity <= 5
                          ? 'text-amber-600'
                          : 'text-slate-800'
                    }`}
                  >
                    {product.quantity}
                    <EditIcon />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onEditProduct(product)}
                  className="text-indigo-600 hover:text-indigo-800 font-medium text-xs bg-indigo-50 hover:bg-indigo-100 px-3 py-1 rounded-md cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onArchiveProduct(product)}
                  className="text-amber-600 hover:text-amber-700 font-medium text-xs bg-amber-50 hover:bg-amber-100 px-3 py-1 rounded-md cursor-pointer"
                >
                  Archive
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteProduct(product)}
                  className="text-red-500 hover:text-red-700 font-medium text-xs bg-red-50 hover:bg-red-100 px-3 py-1 rounded-md cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  )
}
