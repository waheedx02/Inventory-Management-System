import fs from 'fs'
import path from 'path'
import Database from 'better-sqlite3'
import { db, dbPath, closeDatabase, reopenDatabase } from './database'

export async function backupDatabase(
  destinationPath: string
): Promise<void> {
  const destinationDirectory = path.dirname(destinationPath)

  if (!fs.existsSync(destinationDirectory)) {
    fs.mkdirSync(destinationDirectory, {
      recursive: true
    })
  }

  await db.backup(destinationPath)
}

export function getDatabasePath(): string {
  return dbPath
}

export function validateDatabase(
  databasePath: string
): { valid: boolean; error?: string } {
  let testDb: InstanceType<typeof Database> | null = null

  try {
    testDb = new Database(databasePath, {
      readonly: true
    })

    const result = testDb
      .prepare('PRAGMA integrity_check')
      .get() as { integrity_check: string }

    if (result.integrity_check !== 'ok') {
      return {
        valid: false,
        error: 'The selected database failed the SQLite integrity check.'
      }
    }

    return {
      valid: true
    }
  } catch (error) {
    console.error('Database validation failed:', error)

    return {
      valid: false,
      error: 'The selected file is not a valid SQLite database.'
    }
  } finally {
    testDb?.close()
  }
}

export async function restoreDatabase(
  sourcePath: string
): Promise<string> {
  if (!fs.existsSync(sourcePath)) {
    throw new Error('The selected backup file does not exist.')
  }

  if (path.resolve(sourcePath) === path.resolve(dbPath)) {
    throw new Error(
      'The selected file is already the active database.'
    )
  }

  // 1. Validate backup before touching current database
  const validation = validateDatabase(sourcePath)

  if (!validation.valid) {
    throw new Error(
      validation.error || 'Invalid database backup.'
    )
  }

  // 2. Create a safety backup of current database
  const timestamp = new Date()
    .toISOString()
    .replace(/[:.]/g, '-')

  const safetyBackupPath = path.join(
    path.dirname(dbPath),
    `inventory-before-restore-${timestamp}.db`
  )

  await backupDatabase(safetyBackupPath)

  // 3. Close active connection
  closeDatabase()

  try {
    // 4. Replace active database
    fs.copyFileSync(sourcePath, dbPath)
  } catch (error) {
    // Try to restore connection even if replacement fails
    reopenDatabase()

    throw error
  }

  // 5. Reopen database connection
  reopenDatabase()

  return safetyBackupPath
}