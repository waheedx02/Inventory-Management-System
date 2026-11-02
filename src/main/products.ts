import { db } from './database'

export interface Product {
  id?: number
  name: string
  sku: string | null
  category_id: number | null
  category_name?: string
  price: number
  quantity: number
  min_stock_level: number
  created_at?: string
  archived: number
}

export function getProducts(): Product[] {
  const stmt = db.prepare(`
    SELECT p.*, c.name as category_name 
    FROM products p 
    LEFT JOIN categories c ON p.category_id = c.id 
    WHERE p.archived = 0
    ORDER BY p.id DESC
  `)

  return stmt.all() as Product[]
}

export function addProduct(
  product: Omit<Product, 'id' | 'created_at' | 'category_name'>
): number | bigint {
  try {
    const stmt = db.prepare(`
      INSERT INTO products (
        name,
        sku,
        category_id,
        price,
        quantity,
        min_stock_level
      )
      VALUES (
        @name,
        @sku,
        @category_id,
        @price,
        @quantity,
        @min_stock_level
      )
    `)

    const info = stmt.run({
      ...product,
      sku: product.sku?.trim() || null
    })

    return info.lastInsertRowid
  } catch (error) {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === 'SQLITE_CONSTRAINT_UNIQUE'
    ) {
      throw new Error(
        `A product with SKU "${product.sku}" already exists.`
      )
    }

    throw error
  }
}

export function updateProduct(product: Product): boolean {
  try {
    const stmt = db.prepare(`
      UPDATE products 
      SET name = @name,
          sku = @sku,
          category_id = @category_id,
          price = @price,
          quantity = @quantity,
          min_stock_level = @min_stock_level
      WHERE id = @id
    `)

    const info = stmt.run({
      id: product.id,
      name: product.name,
      sku: product.sku?.trim() || null,
      category_id: product.category_id,
      price: product.price,
      quantity: product.quantity,
      min_stock_level: product.min_stock_level ?? 5
    })

    return info.changes > 0
  } catch (error) {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === 'SQLITE_CONSTRAINT_UNIQUE'
    ) {
      throw new Error(
        `A product with SKU "${product.sku}" already exists.`
      )
    }

    throw error
  }
}

export function getArchivedProducts(): Product[] {
  const stmt = db.prepare(`
    SELECT p.*, c.name as category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.archived = 1
    ORDER BY p.id DESC
  `)

  return stmt.all() as Product[]
}

export function archiveProduct(id: number): boolean {
  const stmt = db.prepare(`
    UPDATE products
    SET archived = 1
    WHERE id = ?
  `)

  const info = stmt.run(id)

  return info.changes > 0
}

export function restoreProduct(id: number): boolean {
  const stmt = db.prepare(`
    UPDATE products
    SET archived = 0
    WHERE id = ?
  `)

  const info = stmt.run(id)

  return info.changes > 0
}

export function hasOrderHistory(productId: number): boolean {
  const orderItem = db
    .prepare(`
      SELECT 1
      FROM order_items
      WHERE product_id = ?
      LIMIT 1
    `)
    .get(productId)

  return !!orderItem
}

export function deleteProduct(id: number): boolean {
  const hasOrders = hasOrderHistory(id)

  if (hasOrders) {
    throw new Error(
      'This product cannot be deleted because it is already in the order history.'
    )
  }

  const stmt = db.prepare(
    'DELETE FROM products WHERE id = ?'
  )

  const info = stmt.run(id)

  return info.changes > 0
}