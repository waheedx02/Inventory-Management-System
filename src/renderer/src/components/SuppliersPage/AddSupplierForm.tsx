import { useState } from 'react'
import { X } from 'lucide-react'
import type { SupplierInput } from './types'

interface AddSupplierFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (supplier: SupplierInput) => Promise<void>
}

const emptySupplier: SupplierInput = {
  name: '',
  company: '',
  phone: '',
  email: '',
  address: '',
  notes: ''
}

export function AddSupplierForm({
  isOpen,
  onClose,
  onSubmit
}: AddSupplierFormProps): JSX.Element | null {
  const [form, setForm] = useState<SupplierInput>(emptySupplier)
  const [isSaving, setIsSaving] = useState(false)

  if (!isOpen) return null

  const updateField = (
    field: keyof SupplierInput,
    value: string
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value
    }))
  }

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (!form.name.trim()) return

    try {
      setIsSaving(true)

      await onSubmit(form)

      setForm(emptySupplier)
      onClose()
    } finally {
      setIsSaving(false)
    }
  }

  const handleClose = () => {
    if (isSaving) return

    setForm(emptySupplier)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center px-4"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isSaving
        ) {
          handleClose()
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Add Supplier
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Add supplier contact information.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSaving}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Supplier Name <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                value={form.name}
                onChange={(event) =>
                  updateField('name', event.target.value)
                }
                placeholder="e.g. ABC Electronics"
                required
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Company
              </label>

              <input
                type="text"
                value={form.company}
                onChange={(event) =>
                  updateField('company', event.target.value)
                }
                placeholder="Company name"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Phone
                </label>

                <input
                  type="tel"
                  value={form.phone}
                  onChange={(event) =>
                    updateField('phone', event.target.value)
                  }
                  placeholder="0300 1234567"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Email
                </label>

                <input
                  type="email"
                  value={form.email}
                  onChange={(event) =>
                    updateField('email', event.target.value)
                  }
                  placeholder="supplier@example.com"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Address
              </label>

              <textarea
                value={form.address}
                onChange={(event) =>
                  updateField('address', event.target.value)
                }
                placeholder="Supplier address"
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 outline-none resize-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Notes
              </label>

              <textarea
                value={form.notes}
                onChange={(event) =>
                  updateField('notes', event.target.value)
                }
                placeholder="Additional notes..."
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 outline-none resize-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSaving}
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-white cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving || !form.name.trim()}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-sm font-medium cursor-pointer disabled:opacity-50 flex items-center gap-2"
            >
              {isSaving && (
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              )}

              {isSaving ? 'Saving...' : 'Add Supplier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddSupplierForm