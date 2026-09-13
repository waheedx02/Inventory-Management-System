import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import { AddProductForm } from '../components/ProductListPage/AddProductForm'
import { ProductTabs } from '../components/ProductListPage/ProductTabs'
import { ProductTable } from '../components/ProductListPage/ProductTable'
import { DeleteProductDialog } from '../components/ProductListPage/DeleteProductDialog'
import { EditProductModal } from '../components/ProductListPage/EditProductModal'
import { ArchivedProductTable } from '../components/ProductListPage/ArchivedProductTable'
import { ProductSearch } from '../components/ProductListPage/ProductSearch'

import type {
  Category,
  EditableField,
  NewProduct,
  Product,
  ProductTab
} from '../components/ProductListPage/types'

export function ProductsList(): JSX.Element {
  const [products, setProducts] = useState<Product[]>([])
  const [archivedProducts, setArchivedProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  const [selectedCategory, setSelectedCategory] = useState('')
  const [activeTab, setActiveTab] = useState<ProductTab>('active')
  const [searchQuery, setSearchQuery] = useState('')

  const [editingProduct, setEditingProduct] =
    useState<Product | null>(null)

  const [editingCell, setEditingCell] = useState<{
    id: number
    field: EditableField
  } | null>(null)

  const [newProduct, setNewProduct] = useState<NewProduct>({
    name: '',
    sku: '',
    price: '',
    quantity: ''
  })

  // Delete state
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null)
  const [deleteHasOrderHistory, setDeleteHasOrderHistory] = useState(false)
  const [isDeleteLoading, setIsDeleteLoading] = useState(false)

  // -----------------------------
  // Load Products
  // -----------------------------

  const loadProducts = async () => {
    try {
      const data = await window.api.products.getAll()
      setProducts(data)
    } catch (error) {
      console.error('Failed to load products:', error)
    }
  }

  // -----------------------------
  // Load Archived Products
  // -----------------------------

  const loadArchivedProducts = async () => {
    try {
      const data = await window.api.products.getArchived()
      setArchivedProducts(data)
    } catch (error) {
      console.error(
        'Failed to load archived products:',
        error
      )
    }
  }

  // -----------------------------
  // Load Categories
  // -----------------------------

  const loadCategories = async () => {
    try {
      const data = await window.api.categories.getAll()
      setCategories(data)
    } catch (error) {
      console.error(
        'Failed to load categories:',
        error
      )
    }
  }

  // -----------------------------
  // Initial Load
  // -----------------------------

  useEffect(() => {
    void loadProducts()
    void loadArchivedProducts()
    void loadCategories()
  }, [])

  // -----------------------------
  // Add Product
  // -----------------------------

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (!newProduct.name || !newProduct.price) {
      return
    }

    try {
      await window.api.products.add({
        name: newProduct.name,
        sku: newProduct.sku,
        category_id: selectedCategory
          ? parseInt(selectedCategory, 10)
          : null,
        price: parseFloat(newProduct.price),
        quantity: parseInt(
          newProduct.quantity || '0',
          10
        ),
        min_stock_level: 5
      })

      setNewProduct({
        name: '',
        sku: '',
        price: '',
        quantity: ''
      })

      setSelectedCategory('')

      await loadProducts()
    } catch (error) {
      console.error(
        'Failed to add product:',
        error
      )

      const message =
        error instanceof Error
          ? error.message
          : 'Failed to add product. Please try again.'

      alert(message)
    }
  }

  // -----------------------------
  // Update Product
  // -----------------------------

  const handleUpdate = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (!editingProduct) {
      return
    }

    try {
      await window.api.products.update({
        id: editingProduct.id,
        name: editingProduct.name,
        sku: editingProduct.sku || '',
        category_id:
          editingProduct.category_id || null,
        price: Number(editingProduct.price),
        quantity: Number(editingProduct.quantity)
      })

      setEditingProduct(null)

      await Promise.all([
        loadProducts(),
        loadArchivedProducts(),
        loadCategories()
      ])
    } catch (error) {
      console.error(
        'Failed to update product:',
        error
      )

      const message =
        error instanceof Error
          ? error.message
          : 'Failed to save changes. Please try again.'

      alert(message)
    }
  }

  // -----------------------------
  // Archive Product
  // -----------------------------

  const handleArchive = async (product: Product) => {
    try {
      await window.api.products.archive(product.id)

      await Promise.all([
        loadProducts(),
        loadArchivedProducts()
      ])
    } catch (error) {
      console.error(
        'Failed to archive product:',
        error
      )

      const message =
        error instanceof Error
          ? error.message
          : 'Failed to archive product. Please try again.'

      alert(message)
    }
  }

  // -----------------------------
  // Restore Product
  // -----------------------------

  const handleRestore = async (id: number) => {
    try {
      await window.api.products.restore(id)

      await Promise.all([
        loadProducts(),
        loadArchivedProducts()
      ])
    } catch (error) {
      console.error(
        'Failed to restore product:',
        error
      )

      const message =
        error instanceof Error
          ? error.message
          : 'Failed to restore product. Please try again.'

      alert(message)
    }
  }

  // -----------------------------
  // Delete Product Click
  // -----------------------------

  const handleDeleteClick = async (
    product: Product
  ) => {
    try {
      const hasOrders =
        await window.api.products.hasOrderHistory(
          product.id
        )

      setDeletingProduct(product)
      setDeleteHasOrderHistory(hasOrders)
    } catch (error) {
      console.error(
        'Failed to check product order history:',
        error
      )

      alert(
        'Failed to check product order history. Please try again.'
      )
    }
  }

  // -----------------------------
  // Confirm Delete
  // -----------------------------

  const confirmDelete = async () => {
    if (!deletingProduct) {
      return
    }

    setIsDeleteLoading(true)

    try {
      await window.api.products.delete(
        deletingProduct.id
      )

      setDeletingProduct(null)
      setDeleteHasOrderHistory(false)

      await loadProducts()
    } catch (error) {
      console.error(
        'Failed to delete product:',
        error
      )

      const message =
        error instanceof Error
          ? error.message
          : 'Failed to delete product. Please try again.'

      alert(message)
    } finally {
      setIsDeleteLoading(false)
    }
  }

  // -----------------------------
  // Archive From Delete Dialog
  // -----------------------------

  const archiveFromDeleteDialog = async () => {
    if (!deletingProduct) {
      return
    }

    setIsDeleteLoading(true)

    try {
      await window.api.products.archive(
        deletingProduct.id
      )

      setDeletingProduct(null)
      setDeleteHasOrderHistory(false)

      await Promise.all([
        loadProducts(),
        loadArchivedProducts()
      ])
    } catch (error) {
      console.error(
        'Failed to archive product:',
        error
      )

      const message =
        error instanceof Error
          ? error.message
          : 'Failed to archive product. Please try again.'

      alert(message)
    } finally {
      setIsDeleteLoading(false)
    }
  }

  // -----------------------------
  // Inline Price / Quantity Edit
  // -----------------------------

  const commitInlineEdit = async (
    product: Product,
    field: EditableField,
    rawValue: string
  ) => {
    setEditingCell(null)

    const parsed =
      field === 'price'
        ? parseFloat(rawValue)
        : parseInt(rawValue, 10)

    if (Number.isNaN(parsed) || parsed < 0) {
      return
    }

    if (parsed === product[field]) {
      return
    }

    const previousValue = product[field]

    // Optimistic UI update
    setProducts((current) =>
      current.map((item) =>
        item.id === product.id
          ? {
              ...item,
              [field]: parsed
            }
          : item
      )
    )

    try {
      await window.api.products.update({
        id: product.id,
        name: product.name,
        sku: product.sku || '',
        category_id: product.category_id,
        price:
          field === 'price'
            ? parsed
            : product.price,
        quantity:
          field === 'quantity'
            ? parsed
            : product.quantity
      })
    } catch (error) {
      console.error(
        `Failed to update ${field}:`,
        error
      )

      // Rollback optimistic update
      setProducts((current) =>
        current.map((item) =>
          item.id === product.id
            ? {
                ...item,
                [field]: previousValue
              }
            : item
        )
      )

      alert(
        `Failed to save the new ${field}. Please try again.`
      )
    }
  }
  
  // -----------------------------
  // Filter Products by Search Query
  // -----------------------------

  const normalizedSearch = searchQuery.trim().toLowerCase()

  const filteredProducts = products.filter((product) => {
    if (!normalizedSearch) {
      return true
    }

    return (
      product.name.toLowerCase().includes(normalizedSearch) ||
      (product.sku ?? '')
        .toLowerCase()
        .includes(normalizedSearch) ||
      (product.category_name ?? '')
        .toLowerCase()
        .includes(normalizedSearch)
    )
  })

  const filteredArchivedProducts =
    archivedProducts.filter((product) => {
      if (!normalizedSearch) {
        return true
      }

    return (
      product.name
        .toLowerCase()
        .includes(normalizedSearch) ||
      (product.sku ?? '')
        .toLowerCase()
        .includes(normalizedSearch) ||
      (product.category_name ?? '')
        .toLowerCase()
        .includes(normalizedSearch)
    )
  })

  // -----------------------------
  // Render
  // -----------------------------

  return (
    <div className="space-y-6">
      <AddProductForm
        newProduct={newProduct}
        categories={categories}
        selectedCategory={selectedCategory}
        onProductChange={setNewProduct}
        onCategoryChange={setSelectedCategory}
        onSubmit={handleSubmit}
      />

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <ProductTabs
          activeTab={activeTab}
          activeCount={products.length}
          archivedCount={archivedProducts.length}
          onTabChange={setActiveTab}
        />

        <ProductSearch
          value={searchQuery}
          onChange={setSearchQuery}
        />

        {activeTab === 'active' ? (
          <ProductTable
            products={filteredProducts}
            editingCell={editingCell}
            onEditProduct={setEditingProduct}
            onArchiveProduct={handleArchive}
            onDeleteProduct={handleDeleteClick}
            onStartInlineEdit={(id, field) =>
              setEditingCell({
                id,
                field
              })
            }
            onCancelInlineEdit={() =>
              setEditingCell(null)
            }
            onCommitInlineEdit={commitInlineEdit}
          />
        ) : (
          <ArchivedProductTable
            products={filteredArchivedProducts}
            onRestore={handleRestore}
          />
        )}
      </div>

      <DeleteProductDialog
        product={deletingProduct}
        hasOrderHistory={deleteHasOrderHistory}
        isLoading={isDeleteLoading}
        onCancel={() => {
          if (!isDeleteLoading) {
            setDeletingProduct(null)
            setDeleteHasOrderHistory(false)
          }
        }}
        onDelete={confirmDelete}
        onArchive={archiveFromDeleteDialog}
      />

      <EditProductModal
        product={editingProduct}
        categories={categories}
        onProductChange={setEditingProduct}
        onCancel={() =>
          setEditingProduct(null)
        }
        onSubmit={handleUpdate}
      />
    </div>
  )
}

export default ProductsList