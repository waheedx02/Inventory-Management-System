import type { Product } from './types'

interface ArchiveConfirmationDialogProps {
  product: Product | null
  onCancel: () => void
  onConfirm: () => void
}

export function ArchiveConfirmationDialog({
  product,
  onCancel,
  onConfirm
}: ArchiveConfirmationDialogProps): JSX.Element | null {
  if (!product) return null

  return (
    <div
      className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 px-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="archive-product-title"
        className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden"
      >
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center w-11 h-11 rounded-full bg-amber-50 border border-amber-100 shrink-0">
              <svg
                className="w-5 h-5 text-amber-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M3 7h18" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M5 7l1 13h12l1-13" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9 7V4h6v3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            <div className="min-w-0">
              <h3 id="archive-product-title" className="text-lg font-bold text-slate-800">
                Archive Product
              </h3>
              <p className="text-sm text-slate-500 mt-1 leading-5">
                Archive{' '}
                <span className="font-semibold text-slate-700">{product.name}</span>?
                {' '}It will be removed from active inventory and POS, but its order history will be preserved.
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-white transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-lg text-sm transition-colors cursor-pointer"
          >
            Archive Product
          </button>
        </div>
      </div>
    </div>
  )
}
