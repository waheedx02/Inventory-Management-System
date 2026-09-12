import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import { AddProductForm } from '../components/ProductList/AddProductForm'
import { ProductTabs } from '../components/ProductList/ProductTabs'
import { ProductTable } from '../components/ProductList/ProductTable'
import { ArchivedProductTable } from '../components/ProductList/ArchivedProductTable'
import { ArchiveConfirmationDialog } from '../components/ProductList/ArchiveConfirmationDialog'
import { EditProductModal } from '../components/ProductList/EditProductModal'

import type {
  Category,
  EditableField,
  NewProduct,
  Product,
  ProductTab
} from '../components/ProductList/types'

export function ProductsList(): JSX.Element {
  const [products, setProducts] = useState<Product[]>([])
  const [archivedProducts, setArchivedProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  const [selectedCategory, setSelectedCategory] = useState('')
  const [activeTab, setActiveTab] = useState<ProductTab>('active')

  const [editingProduct, setEditingProduct] =
    useState<Product | null>(null)

  const [archivingProduct, setArchivingProduct] =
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
      console.error('Failed to load archived products:', error)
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
      console.error('Failed to load categories:', error)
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
        quantity: parseInt(newProduct.quantity || '0', 10),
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
      console.error('Failed to add product:', error)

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
        category_id: editingProduct.category_id || null,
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
      console.error('Failed to update product:', error)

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

  const handleArchive = async (id: number) => {
    try {
      await window.api.products.archive(id)

      await Promise.all([
        loadProducts(),
        loadArchivedProducts()
      ])
    } catch (error) {
      console.error('Failed to archive product:', error)

      const message =
        error instanceof Error
          ? error.message
          : 'Failed to archive product. Please try again.'

      alert(message)
    }
  }

  // -----------------------------
  // Confirm Archive
  // -----------------------------

  const confirmArchive = async () => {
    if (!archivingProduct) {
      return
    }

    await handleArchive(archivingProduct.id)

    setArchivingProduct(null)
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
      console.error('Failed to restore product:', error)

      const message =
        error instanceof Error
          ? error.message
          : 'Failed to restore product. Please try again.'

      alert(message)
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

  return (
    <div className="space-y-6">
      {/* Add Product */}
      <AddProductForm
        newProduct={newProduct}
        categories={categories}
        selectedCategory={selectedCategory}
        onProductChange={setNewProduct}
        onCategoryChange={setSelectedCategory}
        onSubmit={handleSubmit}
      />

      {/* Product List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Tabs */}
        <ProductTabs
          activeTab={activeTab}
          activeCount={products.length}
          archivedCount={archivedProducts.length}
          onTabChange={setActiveTab}
        />

        {/* Active Products */}
        {activeTab === 'active' ? (
          <ProductTable
            products={products}
            editingCell={editingCell}
            onEditProduct={setEditingProduct}
            onArchiveProduct={setArchivingProduct}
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
          /* Archived Products */
          <ArchivedProductTable
            products={archivedProducts}
            onRestore={handleRestore}
          />
        )}
      </div>

      {/* Archive Confirmation */}
      <ArchiveConfirmationDialog
        product={archivingProduct}
        onCancel={() =>
          setArchivingProduct(null)
        }
        onConfirm={confirmArchive}
      />

      {/* Edit Product */}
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