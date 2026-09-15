import { Search, X } from 'lucide-react'

interface PurchaseSearchProps {
  value: string
  onChange: (value: string) => void
}

export function PurchaseSearch({
  value,
  onChange
}: PurchaseSearchProps): JSX.Element {
  return (
    <div className="relative flex-1 min-w-[240px]">
      <Search
        size={17}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
      />

      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search purchases..."
        className="w-full h-10 pl-9 pr-9 rounded-lg border border-slate-300 bg-white text-sm text-slate-700 placeholder:text-slate-400 outline-none transition-colors focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
      />

      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
        >
          <X size={16} />
        </button>
      )}
    </div>
  )
}

export default PurchaseSearch