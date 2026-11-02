import { db } from './database'

export interface Category {
  id?: number
  name: string
  created_at?: string
}

export function getCategories(): Category[] {
  const stmt = db.prepare('SELECT * FROM categories ORDER BY name ASC')
  return stmt.all() as Category[]
}

export function addCategory(name: string): number | bigint {
  const stmt = db.prepare('INSERT INTO categories (name) VALUES (?)')
  const info = stmt.run(name)
  return info.lastInsertRowid
}

export function deleteCategory(id: number): boolean {
  const stmt = db.prepare('DELETE FROM categories WHERE id = ?')
  const info = stmt.run(id)
  return info.changes > 0
}