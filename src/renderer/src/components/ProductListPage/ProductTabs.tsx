import type { ProductTab } from './types'

interface ProductTabsProps {
  activeTab: ProductTab
  activeCount: number
  archivedCount: number
  onTabChange: (tab: ProductTab) => void
}

export function ProductTabs({
  activeTab,
  activeCount,
  archivedCount,
  onTabChange
}: ProductTabsProps): JSX.Element {
  return (
    <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
        <button
          type="button"
          onClick={() => onTabChange('active')}
          className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'active'
              ? 'bg-white text-slate-800 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Products
          <span className="ml-1.5 text-xs text-slate-400">{activeCount}</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('archived')}
          className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
            activeTab === 'archived'
              ? 'bg-white text-slate-800 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Archived
          <span className="ml-1.5 text-xs text-slate-400">{archivedCount}</span>
        </button>
      </div>
    </div>
  )
}
