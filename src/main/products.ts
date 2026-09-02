import db from './db'

export interface Product {
  id?: number
  name: string
  sku: string
  category_id: number | null
  category_name?: string
  price: number
  quantity: number
  min_stock_level: number
  created_at?: string
}

export function getProducts(): Product[] {
  const stmt = db.prepare(`
    SELECT p.*, c.name as category_name 
    FROM products p 
    LEFT JOIN categories c ON p.category_id = c.id 
    ORDER BY p.id DESC
  `)
  return stmt.all() as Product[]
}

export function addProduct(product: Omit<Product, 'id' | 'created_at' | 'category_name'>): number | bigint {
  const stmt = db.prepare(`
    INSERT INTO products (name, sku, category_id, price, quantity, min_stock_level)
    VALUES (@name, @sku, @category_id, @price, @quantity, @min_stock_level)
  `)
  const info = stmt.run(product)
  return info.lastInsertRowid
}

export function deleteProduct(id: number): boolean {
  const stmt = db.prepare('DELETE FROM products WHERE id = ?')
  const info = stmt.run(id)
  return info.changes > 0
}

export function processOrder(cart: { id: number; cartQuantity: number }[]): boolean {
  const updateStock = db.prepare('UPDATE products SET quantity = quantity - ? WHERE id = ?')
  
  // Wrap in a transaction to ensure all or nothing updates
  const transaction = db.transaction((items) => {
    for (const item of items) {
      updateStock.run(item.cartQuantity, item.id)
    }
  })

  try {
    transaction(cart)
    return true
  } catch (error) {
    console.error('Order processing failed:', error)
    return false
  }
}

export function updateProduct(product: Product): boolean {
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
  const info = stmt.run(product)
  return info.changes > 0
}