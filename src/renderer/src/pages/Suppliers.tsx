import { useEffect, useMemo, useState } from 'react'
import { Plus, RefreshCw, Users } from 'lucide-react'

import SupplierSearch from '../components/SuppliersPage/SupplierSearch'
import SupplierTabs from '../components/SuppliersPage/SupplierTabs'
import SupplierTable from '../components/SuppliersPage/SupplierTable'
import ArchivedSupplierTable from '../components/SuppliersPage/ArchivedSupplierTable'
import AddSupplierForm from '../components/SuppliersPage/AddSupplierForm'
import EditSupplierModal from '../components/SuppliersPage/EditSupplierModal'
import DeleteSupplierDialog from '../components/SuppliersPage/DeleteSupplierDialog'

import type {
  Supplier,
  SupplierInput,
  SupplierTab
} from '../components/SuppliersPage/types'

export function Suppliers(): JSX.Element {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [archivedSuppliers, setArchivedSuppliers] =
    useState<Supplier[]>([])

  const [activeTab, setActiveTab] =
    useState<SupplierTab>('active')

  const [searchQuery, setSearchQuery] = useState('')

  const [showAddSupplier, setShowAddSupplier] =
    useState(false)

  const [editingSupplier, setEditingSupplier] =
    useState<Supplier | null>(null)

  const [deletingSupplier, setDeletingSupplier] =
    useState<Supplier | null>(null)

  const [deleteHasPurchaseHistory, setDeleteHasPurchaseHistory] =
    useState(false)

  const [isDeleteLoading, setIsDeleteLoading] =
    useState(false)

  const [isLoading, setIsLoading] = useState(true)

  const loadSuppliers = async () => {
    try {
      setIsLoading(true)

      const [active, archived] = await Promise.all([
        window.api.suppliers.getAll(),
        window.api.suppliers.getArchived()
      ])

      setSuppliers(active)
      setArchivedSuppliers(archived)
    } catch (error) {
      console.error('Failed to load suppliers:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadSuppliers()
  }, [])

  const normalizedSearch = searchQuery
    .trim()
    .toLowerCase()

  const filteredSuppliers = useMemo(() => {
    if (!normalizedSearch) return suppliers

    return suppliers.filter((supplier) => {
      return (
        supplier.name
          .toLowerCase()
          .includes(normalizedSearch) ||
        (supplier.company ?? '')
          .toLowerCase()
          .includes(normalizedSearch) ||
        (supplier.phone ?? '')
          .toLowerCase()
          .includes(normalizedSearch) ||
        (supplier.email ?? '')
          .toLowerCase()
          .includes(normalizedSearch)
      )
    })
  }, [suppliers, normalizedSearch])

  const filteredArchivedSuppliers = useMemo(() => {
    if (!normalizedSearch) return archivedSuppliers

    return archivedSuppliers.filter((supplier) => {
      return (
        supplier.name
          .toLowerCase()
          .includes(normalizedSearch) ||
        (supplier.company ?? '')
          .toLowerCase()
          .includes(normalizedSearch) ||
        (supplier.phone ?? '')
          .toLowerCase()
          .includes(normalizedSearch) ||
        (supplier.email ?? '')
          .toLowerCase()
          .includes(normalizedSearch)
      )
    })
  }, [archivedSuppliers, normalizedSearch])

  const handleAddSupplier = async (
    supplier: SupplierInput
  ) => {
    await window.api.suppliers.add(supplier)
    await loadSuppliers()
  }

  const handleUpdateSupplier = async (
    id: number,
    supplier: SupplierInput
  ) => {
    await window.api.suppliers.update(id, supplier)
    await loadSuppliers()
  }

  const handleArchiveSupplier = async (
    supplier: Supplier
  ) => {
    try {
      await window.api.suppliers.archive(supplier.id)
      await loadSuppliers()
    } catch (error) {
      console.error('Failed to archive supplier:', error)
    }
  }

  const handleRestoreSupplier = async (
    supplier: Supplier
  ) => {
    try {
      await window.api.suppliers.restore(supplier.id)
      await loadSuppliers()
    } catch (error) {
      console.error('Failed to restore supplier:', error)
    }
  }

  const handleDeleteClick = async (
    supplier: Supplier
  ) => {
    try {
      const hasHistory =
        await window.api.suppliers.hasPurchaseHistory(
          supplier.id
        )

      setDeleteHasPurchaseHistory(hasHistory)
      setDeletingSupplier(supplier)
    } catch (error) {
      console.error(
        'Failed to check supplier purchase history:',
        error
      )
    }
  }

  const handleDelete = async () => {
    if (!deletingSupplier) return

    try {
      setIsDeleteLoading(true)

      await window.api.suppliers.delete(
        deletingSupplier.id
      )

      setDeletingSupplier(null)
      setDeleteHasPurchaseHistory(false)

      await loadSuppliers()
    } catch (error) {
      console.error('Failed to delete supplier:', error)
    } finally {
      setIsDeleteLoading(false)
    }
  }

  const handleArchiveFromDialog = async () => {
    if (!deletingSupplier) return

    try {
      setIsDeleteLoading(true)

      await window.api.suppliers.archive(
        deletingSupplier.id
      )

      setDeletingSupplier(null)
      setDeleteHasPurchaseHistory(false)

      await loadSuppliers()
    } catch (error) {
      console.error('Failed to archive supplier:', error)
    } finally {
      setIsDeleteLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Users
              size={21}
              className="text-slate-600"
            />

            <h1 className="text-2xl font-bold text-slate-800">
              Suppliers
            </h1>
          </div>

          <p className="text-sm text-slate-500 mt-1">
            Manage your suppliers and purchasing relationships.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadSuppliers()}
            disabled={isLoading}
            title="Refresh suppliers"
            className="p-2.5 rounded-lg border border-slate-300 text-slate-500 hover:bg-white hover:text-slate-700 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={isLoading ? 'animate-spin' : ''}
            />
          </button>

          <button
            type="button"
            onClick={() => setShowAddSupplier(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-sm font-medium cursor-pointer"
          >
            <Plus size={17} />
            Add Supplier
          </button>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <SupplierTabs
          activeTab={activeTab}
          onChange={setActiveTab}
          activeCount={suppliers.length}
          archivedCount={archivedSuppliers.length}
        />

        <SupplierSearch
          value={searchQuery}
          onChange={setSearchQuery}
        />

        {activeTab === 'active' ? (
          <SupplierTable
            suppliers={filteredSuppliers}
            onEdit={setEditingSupplier}
            onArchive={handleArchiveSupplier}
            onDelete={handleDeleteClick}
          />
        ) : (
          <ArchivedSupplierTable
            suppliers={filteredArchivedSuppliers}
            onRestore={handleRestoreSupplier}
          />
        )}
      </div>

      {/* Add */}
      <AddSupplierForm
        isOpen={showAddSupplier}
        onClose={() => setShowAddSupplier(false)}
        onSubmit={handleAddSupplier}
      />

      {/* Edit */}
      <EditSupplierModal
        supplier={editingSupplier}
        onClose={() => setEditingSupplier(null)}
        onSubmit={handleUpdateSupplier}
      />

      {/* Delete */}
      <DeleteSupplierDialog
        supplier={deletingSupplier}
        hasPurchaseHistory={deleteHasPurchaseHistory}
        isLoading={isDeleteLoading}
        onCancel={() => {
          if (isDeleteLoading) return

          setDeletingSupplier(null)
          setDeleteHasPurchaseHistory(false)
        }}
        onDelete={handleDelete}
        onArchive={handleArchiveFromDialog}
      />
    </div>
  )
}

export default Suppliers