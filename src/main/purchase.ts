import { db } from './database'

export type PaymentStatus = 'PAID' | 'PARTIAL' | 'UNPAID'

export interface PurchaseItemInput {
  productId: number
  quantity: number
  costPrice: number
}

export interface CreatePurchaseInput {
  supplierId: number
  items: PurchaseItemInput[]
  paymentStatus: PaymentStatus
  paidAmount: number
  notes?: string
}

export interface Purchase {
  id: number
  supplier_id: number
  supplier_name: string
  total: number
  payment_status: PaymentStatus
  paid_amount: number
  notes: string | null
  created_at: string
}

export interface PurchaseItem {
  id: number
  purchase_id: number
  product_id: number
  product_name: string
  sku: string | null
  quantity: number
  cost_price: number
  total: number
}

export interface PurchaseDetails extends Purchase {
  items: PurchaseItem[]
}

export function getPurchases(): Purchase[] {
  const stmt = db.prepare(`
    SELECT
      p.id,
      p.supplier_id,
      s.name AS supplier_name,
      p.total,
      p.payment_status,
      p.paid_amount,
      p.notes,
      p.created_at
    FROM purchases p
    INNER JOIN suppliers s
      ON s.id = p.supplier_id
    ORDER BY p.id DESC
  `)

  return stmt.all() as Purchase[]
}

export function getPurchaseById(
  id: number
): PurchaseDetails | undefined {
  const purchase = db
    .prepare(`
      SELECT
        p.id,
        p.supplier_id,
        s.name AS supplier_name,
        p.total,
        p.payment_status,
        p.paid_amount,
        p.notes,
        p.created_at
      FROM purchases p
      INNER JOIN suppliers s
        ON s.id = p.supplier_id
      WHERE p.id = ?
    `)
    .get(id) as Purchase | undefined

  if (!purchase) {
    return undefined
  }

  const items = db
    .prepare(`
      SELECT
        id,
        purchase_id,
        product_id,
        product_name,
        sku,
        quantity,
        cost_price,
        total
      FROM purchase_items
      WHERE purchase_id = ?
      ORDER BY id ASC
    `)
    .all(id) as PurchaseItem[]

  return {
    ...purchase,
    items
  }
}

export function getPurchasesBySupplier(
  supplierId: number
): Purchase[] {
  const stmt = db.prepare(`
    SELECT
      p.id,
      p.supplier_id,
      s.name AS supplier_name,
      p.total,
      p.payment_status,
      p.paid_amount,
      p.notes,
      p.created_at
    FROM purchases p
    INNER JOIN suppliers s
      ON s.id = p.supplier_id
    WHERE p.supplier_id = ?
    ORDER BY p.id DESC
  `)

  return stmt.all(supplierId) as Purchase[]
}

export function createPurchase(
  input: CreatePurchaseInput
): PurchaseDetails {
  if (!Number.isInteger(input.supplierId) || input.supplierId <= 0) {
    throw new Error('Please select a valid supplier.')
  }

  if (!input.items || input.items.length === 0) {
    throw new Error('Please add at least one product.')
  }

  if (
    input.paymentStatus !== 'PAID' &&
    input.paymentStatus !== 'PARTIAL' &&
    input.paymentStatus !== 'UNPAID'
  ) {
    throw new Error('Invalid payment status.')
  }

  const supplier = db
    .prepare(`
      SELECT id, archived
      FROM suppliers
      WHERE id = ?
    `)
    .get(input.supplierId) as
    | { id: number; archived: number }
    | undefined

  if (!supplier) {
    throw new Error('Supplier not found.')
  }

  if (supplier.archived === 1) {
    throw new Error('Archived suppliers cannot receive new stock.')
  }

  const normalizedItems = input.items.map((item) => ({
    productId: Number(item.productId),
    quantity: Number(item.quantity),
    costPrice: Number(item.costPrice)
  }))

  for (const item of normalizedItems) {
    if (!Number.isInteger(item.productId) || item.productId <= 0) {
      throw new Error('Invalid product selected.')
    }

    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      throw new Error('Product quantity must be greater than zero.')
    }

    if (!Number.isFinite(item.costPrice) || item.costPrice < 0) {
      throw new Error('Product cost price cannot be negative.')
    }
  }

  const seenProducts = new Set<number>()

  for (const item of normalizedItems) {
    if (seenProducts.has(item.productId)) {
      throw new Error(
        'The same product cannot be added more than once.'
      )
    }

    seenProducts.add(item.productId)
  }

  const productIds = normalizedItems.map((item) => item.productId)

  const products = db
    .prepare(`
      SELECT
        id,
        name,
        sku,
        archived
      FROM products
      WHERE id IN (${productIds.map(() => '?').join(', ')})
    `)
    .all(...productIds) as {
    id: number
    name: string
    sku: string | null
    archived: number
  }[]

  if (products.length !== normalizedItems.length) {
    throw new Error('One or more selected products could not be found.')
  }

  for (const product of products) {
    if (product.archived === 1) {
      throw new Error(
        `Product "${product.name}" is archived and cannot receive stock.`
      )
    }
  }

  const productMap = new Map(
    products.map((product) => [product.id, product])
  )

  const total = normalizedItems.reduce(
    (sum, item) => sum + item.quantity * item.costPrice,
    0
  )

  const paidAmount = Number(input.paidAmount)

  if (!Number.isFinite(paidAmount) || paidAmount < 0) {
    throw new Error('Paid amount cannot be negative.')
  }

  if (paidAmount > total) {
    throw new Error('Paid amount cannot be greater than the purchase total.')
  }

  if (input.paymentStatus === 'PAID' && paidAmount !== total) {
    throw new Error(
      'A paid purchase must have the full amount paid.'
    )
  }

  if (input.paymentStatus === 'UNPAID' && paidAmount !== 0) {
    throw new Error(
      'An unpaid purchase cannot have a paid amount.'
    )
  }

  if (
    input.paymentStatus === 'PARTIAL' &&
    (paidAmount <= 0 || paidAmount >= total)
  ) {
    throw new Error(
      'A partial payment must be greater than zero and less than the total.'
    )
  }

  if (total <= 0) {
    throw new Error('Purchase total must be greater than zero.')
  }

  const transaction = db.transaction(() => {
    const purchaseResult = db
      .prepare(`
        INSERT INTO purchases (
          supplier_id,
          total,
          payment_status,
          paid_amount,
          notes
        )
        VALUES (
          @supplier_id,
          @total,
          @payment_status,
          @paid_amount,
          @notes
        )
      `)
      .run({
        supplier_id: input.supplierId,
        total,
        payment_status: input.paymentStatus,
        paid_amount: paidAmount,
        notes: input.notes?.trim() || null
      })

    const purchaseId = Number(purchaseResult.lastInsertRowid)

    const insertItem = db.prepare(`
      INSERT INTO purchase_items (
        purchase_id,
        product_id,
        product_name,
        sku,
        quantity,
        cost_price,
        total
      )
      VALUES (
        @purchase_id,
        @product_id,
        @product_name,
        @sku,
        @quantity,
        @cost_price,
        @total
      )
    `)

    const updateProductStock = db.prepare(`
      UPDATE products
      SET quantity = quantity + @quantity
      WHERE id = @product_id
    `)

    const insertStockMovement = db.prepare(`
      INSERT INTO stock_movements (
        product_id,
        type,
        quantity,
        notes
      )
      VALUES (
        @product_id,
        'IN',
        @quantity,
        @notes
      )
    `)

    for (const item of normalizedItems) {
      const product = productMap.get(item.productId)

      if (!product) {
        throw new Error('Product not found.')
      }

      const itemTotal = item.quantity * item.costPrice

      insertItem.run({
        purchase_id: purchaseId,
        product_id: item.productId,
        product_name: product.name,
        sku: product.sku,
        quantity: item.quantity,
        cost_price: item.costPrice,
        total: itemTotal
      })

      const stockResult = updateProductStock.run({
        product_id: item.productId,
        quantity: item.quantity
      })

      if (stockResult.changes !== 1) {
        throw new Error(
          `Failed to update stock for "${product.name}".`
        )
      }

      insertStockMovement.run({
        product_id: item.productId,
        quantity: item.quantity,
        notes: `Stock received from supplier - Purchase #${purchaseId}`
      })
    }

    return purchaseId
  })

  const purchaseId = transaction()

  const purchase = getPurchaseById(purchaseId)

  if (!purchase) {
    throw new Error('Purchase was created but could not be retrieved.')
  }

  return purchase
}