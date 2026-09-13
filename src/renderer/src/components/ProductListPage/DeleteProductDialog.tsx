import type { Product } from './types'

interface DeleteProductDialogProps {
  product: Product | null
  hasOrderHistory: boolean
  isLoading?: boolean
  onCancel: () => void
  onDelete: () => void
  onArchive: () => void
}

export function DeleteProductDialog({
  product,
  hasOrderHistory,
  isLoading = false,
  onCancel,
  onDelete,
  onArchive
}: DeleteProductDialogProps): JSX.Element | null {
  if (!product) {
    return null
  }

  return (
    <div
      className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 px-4"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isLoading
        ) {
          onCancel()
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-product-title"
        className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden"
      >
        {/* Dialog Content */}
        <div className="p-6">
          <div className="flex items-start gap-4">
            {/* Warning Icon */}
            <div
              className={`flex items-center justify-center w-11 h-11 rounded-full shrink-0 ${
                hasOrderHistory
                  ? 'bg-amber-50 border border-amber-100'
                  : 'bg-red-50 border border-red-100'
              }`}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={
                  hasOrderHistory
                    ? 'text-amber-600'
                    : 'text-red-600'
                }
              >
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>

            <div className="min-w-0">
              {hasOrderHistory ? (
                <>
                  <h3
                    id="delete-product-title"
                    className="text-lg font-bold text-slate-800"
                  >
                    Cannot Delete Product
                  </h3>

                  <p className="text-sm text-slate-500 mt-1 leading-5">
                    <span className="font-semibold text-slate-700">
                      {product.name}
                    </span>{' '}
                    cannot be deleted because it is already
                    included in your order history.
                  </p>

                  <p className="text-sm text-slate-500 mt-3 leading-5">
                    You can archive this product instead.
                    It will be removed from active products
                    and POS while keeping its order history.
                  </p>
                </>
              ) : (
                <>
                  <h3
                    id="delete-product-title"
                    className="text-lg font-bold text-slate-800"
                  >
                    Delete Product?
                  </h3>

                  <p className="text-sm text-slate-500 mt-1 leading-5">
                    Are you sure you want to permanently
                    delete{' '}
                    <span className="font-semibold text-slate-700">
                      {product.name}
                    </span>
                    ?
                  </p>

                  <p className="text-sm text-red-500 mt-3 leading-5">
                    This action cannot be undone.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Dialog Actions */}
        <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>

          {hasOrderHistory ? (
            <button
              type="button"
              onClick={onArchive}
              disabled={isLoading}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-lg text-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading && (
                <span
                  className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"
                  aria-hidden="true"
                />
              )}

              {isLoading ? 'Archiving...' : 'Archive Instead'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onDelete}
              disabled={isLoading}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg text-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading && (
                <span
                  className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"
                  aria-hidden="true"
                />
              )}

              {isLoading ? 'Deleting...' : 'Delete Product'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default DeleteProductDialog