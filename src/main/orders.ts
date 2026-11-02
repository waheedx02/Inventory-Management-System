import { db } from './database'

export interface OrderItemInput {
  id: number // product id
  name: string
  sku: string
  price: number
  cartQuantity: number
}

export interface OrderSummary {
  id: number
  created_at: string
  total: number
  printed: number
  item_count: number
}

export interface OrderItemRecord {
  id: number
  order_id: number
  product_id: number | null
  product_name: string
  sku: string
  price: number
  quantity: number
}

export interface OrderDetail extends OrderSummary {
  items: OrderItemRecord[]
}

export function processOrder(cart: OrderItemInput[], printed = false): number | bigint | false {
  const updateStock = db.prepare('UPDATE products SET quantity = quantity - ? WHERE id = ?')
  const insertOrder = db.prepare('INSERT INTO orders (total, printed) VALUES (@total, @printed)')
  const insertItem = db.prepare(`
    INSERT INTO order_items (order_id, product_id, product_name, sku, price, quantity)
    VALUES (@order_id, @product_id, @product_name, @sku, @price, @quantity)
  `)
  const logMovement = db.prepare(
    "INSERT INTO stock_movements (product_id, type, quantity, notes) VALUES (?, 'OUT', ?, ?)"
  )

  const total = cart.reduce((sum, item) => sum + item.price * item.cartQuantity, 0)

  const transaction = db.transaction((items: OrderItemInput[]) => {
    const orderInfo = insertOrder.run({ total, printed: printed ? 1 : 0 })
    const orderId = orderInfo.lastInsertRowid

    for (const item of items) {
      insertItem.run({
        order_id: orderId,
        product_id: item.id,
        product_name: item.name,
        sku: item.sku || '',
        price: item.price,
        quantity: item.cartQuantity
      })
      updateStock.run(item.cartQuantity, item.id)
      logMovement.run(item.id, item.cartQuantity, `Order #${orderId}`)
    }

    return orderId
  })

  try {
    return transaction(cart)
  } catch (error) {
    console.error('Order processing failed:', error)
    return false
  }
}

export function getOrders(): OrderSummary[] {
  const stmt = db.prepare(`
    SELECT o.id, o.created_at, o.total, o.printed, COUNT(oi.id) as item_count
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    GROUP BY o.id
    ORDER BY o.id DESC
  `)
  return stmt.all() as OrderSummary[]
}

export function getOrderById(id: number): OrderDetail | null {
  const order = db
    .prepare('SELECT id, created_at, total, printed FROM orders WHERE id = ?')
    .get(id) as OrderSummary | undefined
  if (!order) return null

  const items = db
    .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC')
    .all(id) as OrderItemRecord[]

  return { ...order, item_count: items.length, items }
}