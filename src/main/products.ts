import db from './db'

export interface Product {
  id?: number
  name: string
  sku: string
  category_id: number | null
  price: number
  quantity: number
  min_stock_level: number
  created_at?: string
}

// Fetch all products
export function getProducts(): Promise<Product[]> {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id 
       ORDER BY p.id DESC`,
      [],
      (err, rows: Product[]) => {
        if (err) reject(err)
        else resolve(rows)
      }
    )
  })
}

// Add a new product
export function addProduct(product: Omit<Product, 'id' | 'created_at'>): Promise<number> {
  return new Promise((resolve, reject) => {
    const { name, sku, category_id, price, quantity, min_stock_level } = product
    db.run(
      `INSERT INTO products (name, sku, category_id, price, quantity, min_stock_level)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, sku, category_id, price, quantity, min_stock_level],
      function (err) {
        if (err) reject(err)
        else resolve(this.lastID) // Returns the auto-incremented ID of the new item
      }
    )
  })
}

// Delete a product by ID
export function deleteProduct(id: number): Promise<boolean> {
  return new Promise((resolve, reject) => {
    db.run(`DELETE FROM products WHERE id = ?`, [id], function (err) {
      if (err) reject(err)
      else resolve(this.changes > 0)
    })
  })
}
