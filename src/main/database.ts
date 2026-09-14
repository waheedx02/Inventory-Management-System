import Database from 'better-sqlite3'
import path from 'path'
import { app } from 'electron'

export const dbPath = path.join(
  app.getPath('userData'),
  'inventory.db'
)

export let db: InstanceType<typeof Database> =
  new Database(dbPath)

export function closeDatabase(): void {
  if (db.open) {
    db.close()
  }
}

export function reopenDatabase(): void {
  if (!db.open) {
    db = new Database(dbPath)
  }
}

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      sku TEXT UNIQUE,
      category_id INTEGER,
      price REAL NOT NULL DEFAULT 0.0,
      quantity INTEGER NOT NULL DEFAULT 0,
      min_stock_level INTEGER DEFAULT 5,
      archived INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories (id)
    );

    CREATE TABLE IF NOT EXISTS stock_movements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      type TEXT CHECK(type IN ('IN', 'OUT')) NOT NULL,
      quantity INTEGER NOT NULL,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products (id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      total REAL NOT NULL DEFAULT 0,
      printed INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER,
      product_name TEXT NOT NULL,
      sku TEXT,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders (id)
    );

    CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items (order_id);
  `)

  const productColumns = db
    .prepare(`PRAGMA table_info(products)`)
    .all() as { name: string }[]

  const hasArchivedColumn = productColumns.some(
    (column) => column.name === 'archived'
  )

  if (!hasArchivedColumn) {
    db.exec(`
      ALTER TABLE products
      ADD COLUMN archived INTEGER NOT NULL DEFAULT 0
    `)
  }
}

export default db