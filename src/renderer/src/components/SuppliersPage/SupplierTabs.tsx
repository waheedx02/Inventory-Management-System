import type { SupplierTab } from './types'

interface SupplierTabsProps {
  activeTab: SupplierTab
  onChange: (value: SupplierTab) => void
  activeCount: number
  archivedCount: number
}

export function SupplierTabs({
  activeTab,
  onChange,
  activeCount,
  archivedCount
}: SupplierTabsProps): JSX.Element {
  return (
    <div className="px-5 pt-4 border-b border-slate-200">
      <div className="flex items-center gap-6">
        <button
          type="button"
          onClick={() => onChange('active')}
          className={`pb-3 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'active'
              ? 'text-slate-800 border-slate-800'
              : 'text-slate-500 border-transparent hover:text-slate-700'
          }`}
        >
          Suppliers

          <span className="ml-2 text-xs text-slate-400">
            {activeCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onChange('archived')}
          className={`pb-3 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'archived'
              ? 'text-slate-800 border-slate-800'
              : 'text-slate-500 border-transparent hover:text-slate-700'
          }`}
        >
          Archived

          <span className="ml-2 text-xs text-slate-400">
            {archivedCount}
          </span>
        </button>
      </div>
    </div>
  )
}

export default SupplierTabs