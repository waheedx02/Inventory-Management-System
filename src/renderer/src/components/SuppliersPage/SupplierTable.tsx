import {
  Archive,
  Edit,
  Trash2,
  Building2,
  Phone,
  Mail
} from 'lucide-react'

import type { Supplier } from './types'

interface SupplierTableProps {
  suppliers: Supplier[]
  onEdit: (supplier: Supplier) => void
  onArchive: (supplier: Supplier) => void
  onDelete: (supplier: Supplier) => void
}

export function SupplierTable({
  suppliers,
  onEdit,
  onArchive,
  onDelete
}: SupplierTableProps): JSX.Element {
  if (suppliers.length === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <Building2
          size={34}
          className="mx-auto text-slate-300"
        />

        <h3 className="mt-3 text-sm font-semibold text-slate-700">
          No suppliers found
        </h3>

        <p className="mt-1 text-sm text-slate-400">
          Add your first supplier to get started.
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
                    <div className="flex items-center gap-1.5 mt-1">
                      <Building2
                        size={13}
                        className="text-slate-400"
                      />

                      <span className="text-xs text-slate-400">
                        {supplier.company}
                      </span>
                    </div>
                  )}
                </div>
              </td>

              <td className="px-5 py-4">
                <div className="space-y-1">
                  {supplier.phone && (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Phone size={13} />
                      {supplier.phone}
                    </div>
                  )}

                  {supplier.email && (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Mail size={13} />
                      {supplier.email}
                    </div>
                  )}

                  {!supplier.phone && !supplier.email && (
                    <span className="text-xs text-slate-400">
                      No contact information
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
                <div className="flex justify-end items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(supplier)}
                    title="Edit supplier"
                    className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Edit size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onArchive(supplier)}
                    title="Archive supplier"
                    className="p-2 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 cursor-pointer"
                  >
                    <Archive size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(supplier)}
                    title="Delete supplier"
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 size={16} />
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

export default SupplierTable