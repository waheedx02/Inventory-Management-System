import { Building2, RotateCcw } from 'lucide-react'
import type { Supplier } from './types'

interface ArchivedSupplierTableProps {
  suppliers: Supplier[]
  onRestore: (supplier: Supplier) => void
}

export function ArchivedSupplierTable({
  suppliers,
  onRestore
}: ArchivedSupplierTableProps): JSX.Element {
  if (suppliers.length === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <Building2
          size={34}
          className="mx-auto text-slate-300"
        />

        <h3 className="mt-3 text-sm font-semibold text-slate-700">
          No archived suppliers
        </h3>

        <p className="mt-1 text-sm text-slate-400">
          Archived suppliers will appear here.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/70">
            <th className="px-5 py-3 text-xs font-semibold text-slate-500">
              Supplier
            </th>

            <th className="px-5 py-3 text-xs font-semibold text-slate-500">
              Contact
            </th>

            <th className="px-5 py-3 text-xs font-semibold text-slate-500">
              Address
            </th>

            <th className="px-5 py-3 text-xs font-semibold text-slate-500 text-right">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {suppliers.map((supplier) => (
            <tr
              key={supplier.id}
              className="hover:bg-slate-50/60 transition-colors"
            >
              <td className="px-5 py-4">
                <div>
                  <p className="text-sm font-semibold text-slate-700">
                    {supplier.name}
                  </p>

                  {supplier.company && (
                    <p className="text-xs text-slate-400 mt-1">
                      {supplier.company}
                    </p>
                  )}
                </div>
              </td>

              <td className="px-5 py-4">
                <div className="space-y-1">
                  {supplier.phone && (
                    <p className="text-xs text-slate-500">
                      {supplier.phone}
                    </p>
                  )}

                  {supplier.email && (
                    <p className="text-xs text-slate-500">
                      {supplier.email}
                    </p>
                  )}

                  {!supplier.phone && !supplier.email && (
                    <span className="text-xs text-slate-400">
                      —
                    </span>
                  )}
                </div>
              </td>

              <td className="px-5 py-4 max-w-xs">
                <p className="text-sm text-slate-500 truncate">
                  {supplier.address || '—'}
                </p>
              </td>

              <td className="px-5 py-4">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onRestore(supplier)}
                    title="Restore supplier"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                  >
                    <RotateCcw size={15} />
                    Restore
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ArchivedSupplierTable