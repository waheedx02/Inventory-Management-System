import type { Supplier } from './types'

interface DeleteSupplierDialogProps {
  supplier: Supplier | null
  hasPurchaseHistory: boolean
  isLoading?: boolean
  onCancel: () => void
  onDelete: () => void
  onArchive: () => void
}

export function DeleteSupplierDialog({
  supplier,
  hasPurchaseHistory,
  isLoading = false,
  onCancel,
  onDelete,
  onArchive
}: DeleteSupplierDialogProps): JSX.Element | null {
  if (!supplier) return null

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
        className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden"
      >
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div
              className={`flex items-center justify-center w-11 h-11 rounded-full shrink-0 ${
                hasPurchaseHistory
                  ? 'bg-amber-50 border border-amber-100'
                  : 'bg-red-50 border border-red-100'
              }`}
            >
              <span
                className={
                  hasPurchaseHistory
                    ? 'text-amber-600 text-xl'
                    : 'text-red-600 text-xl'
                }
              >
                !
              </span>
            </div>

            <div className="min-w-0">
              {hasPurchaseHistory ? (
                <>
                  <h3 className="text-lg font-bold text-slate-800">
                    Cannot Delete Supplier
                  </h3>

                  <p className="text-sm text-slate-500 mt-1 leading-5">
                    <span className="font-semibold text-slate-700">
                      {supplier.name}
                    </span>{' '}
                    cannot be deleted because it already has
                    purchase history.
                  </p>

                  <p className="text-sm text-slate-500 mt-3 leading-5">
                    You can archive this supplier instead.
                    Its purchase history will remain intact.
                  </p>
                </>
              ) : (
                <>
                  <h3 className="text-lg font-bold text-slate-800">
                    Delete Supplier?
                  </h3>

                  <p className="text-sm text-slate-500 mt-1 leading-5">
                    Are you sure you want to permanently
                    delete{' '}
                    <span className="font-semibold text-slate-700">
                      {supplier.name}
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

        <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-white cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>

          {hasPurchaseHistory ? (
            <button
              type="button"
              onClick={onArchive}
              disabled={isLoading}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-lg text-sm cursor-pointer disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading && (
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              )}

              {isLoading
                ? 'Archiving...'
                : 'Archive Instead'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onDelete}
              disabled={isLoading}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg text-sm cursor-pointer disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading && (
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              )}

              {isLoading
                ? 'Deleting...'
                : 'Delete Supplier'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default DeleteSupplierDialog