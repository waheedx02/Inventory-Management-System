import { db } from './database'

export interface Supplier {
  id: number
  name: string
  company: string | null
  phone: string | null
  email: string | null
  address: string | null
  notes: string | null
  archived: number
  created_at: string
}

export interface SupplierInput {
  name: string
  company?: string
  phone?: string
  email?: string
  address?: string
  notes?: string
}

export function getSuppliers(): Supplier[] {
  const stmt = db.prepare(`
    SELECT
      id,
      name,
      company,
      phone,
      email,
      address,
      notes,
      archived,
      created_at
    FROM suppliers
    WHERE archived = 0
    ORDER BY id DESC
  `)

  return stmt.all() as Supplier[]
}

export function getArchivedSuppliers(): Supplier[] {
  const stmt = db.prepare(`
    SELECT
      id,
      name,
      company,
      phone,
      email,
      address,
      notes,
      archived,
      created_at
    FROM suppliers
    WHERE archived = 1
    ORDER BY id DESC
  `)

  return stmt.all() as Supplier[]
}

export function getSupplierById(id: number): Supplier | undefined {
  const stmt = db.prepare(`
    SELECT
      id,
      name,
      company,
      phone,
      email,
      address,
      notes,
      archived,
      created_at
    FROM suppliers
    WHERE id = ?
  `)

  return stmt.get(id) as Supplier | undefined
}

export function addSupplier(supplier: SupplierInput): Supplier {
  const stmt = db.prepare(`
    INSERT INTO suppliers (
      name,
      company,
      phone,
      email,
      address,
      notes
    )
    VALUES (
      @name,
      @company,
      @phone,
      @email,
      @address,
      @notes
    )
  `)

  const result = stmt.run({
    name: supplier.name.trim(),
    company: supplier.company?.trim() || null,
    phone: supplier.phone?.trim() || null,
    email: supplier.email?.trim() || null,
    address: supplier.address?.trim() || null,
    notes: supplier.notes?.trim() || null
  })

  const createdSupplier = getSupplierById(
    Number(result.lastInsertRowid)
  )

  if (!createdSupplier) {
    throw new Error('Failed to create supplier.')
  }

  return createdSupplier
}

export function updateSupplier(
  id: number,
  supplier: SupplierInput
): boolean {
  const stmt = db.prepare(`
    UPDATE suppliers
    SET
      name = @name,
      company = @company,
      phone = @phone,
      email = @email,
      address = @address,
      notes = @notes
    WHERE id = @id
  `)

  const result = stmt.run({
    id,
    name: supplier.name.trim(),
    company: supplier.company?.trim() || null,
    phone: supplier.phone?.trim() || null,
    email: supplier.email?.trim() || null,
    address: supplier.address?.trim() || null,
    notes: supplier.notes?.trim() || null
  })

  return result.changes > 0
}

export function hasPurchaseHistory(
  supplierId: number
): boolean {
  const purchase = db
    .prepare(`
      SELECT 1
      FROM purchases
      WHERE supplier_id = ?
      LIMIT 1
    `)
    .get(supplierId)

  return !!purchase
}

export function deleteSupplier(id: number): boolean {
  const hasPurchases = hasPurchaseHistory(id)

  if (hasPurchases) {
    throw new Error(
      'This supplier cannot be deleted because it has purchase history.'
    )
  }

  const stmt = db.prepare(`
    DELETE FROM suppliers
    WHERE id = ?
  `)

  const result = stmt.run(id)

  return result.changes > 0
}

export function archiveSupplier(id: number): boolean {
  const stmt = db.prepare(`
    UPDATE suppliers
    SET archived = 1
    WHERE id = ?
  `)

  const result = stmt.run(id)

  return result.changes > 0
}

export function restoreSupplier(id: number): boolean {
  const stmt = db.prepare(`
    UPDATE suppliers
    SET archived = 0
    WHERE id = ?
  `)

  const result = stmt.run(id)

  return result.changes > 0
}