import { Building2 } from 'lucide-react'
import type { Supplier } from '../SuppliersPage/types'

interface SupplierSelectProps {
  suppliers: Supplier[]
  value: number | null
  onChange: (supplierId: number | null) => void
  disabled?: boolean
}

export function SupplierSelect({
  suppliers,
  value,
  onChange,
  disabled = false
}: SupplierSelectProps): JSX.Element {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">
        Supplier <span className="text-red-500">*</span>
      </label>

      <div className="relative">
        <Building2
          size={17}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        />

        <select
          value={value ?? ''}
          onChange={(event) => {
            const supplierId = event.target.value
              ? Number(event.target.value)
              : null

            onChange(supplierId)
          }}
          disabled={disabled}
          className="w-full h-11 pl-10 pr-10 rounded-lg border border-slate-300 bg-white text-sm text-slate-700 outline-none transition-colors focus:border-slate-400 focus:ring-2 focus:ring-slate-100 disabled:bg-slate-50 disabled:text-slate-400"
        >
          <option value="">Select supplier...</option>

          {suppliers.map((supplier) => (
            <option key={supplier.id} value={supplier.id}>
              {supplier.name}
              {supplier.company ? ` — ${supplier.company}` : ''}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

export default SupplierSelect