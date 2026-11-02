import fs from 'fs'
import path from 'path'
import Database from 'better-sqlite3'
import { db, dbPath, closeDatabase, reopenDatabase } from './database'

// Tables that every legitimate inventory backup must contain.
const REQUIRED_TABLES = ['products', 'orders', 'order_items']

// SQLite journal files that must never survive a database swap.
const JOURNAL_SUFFIXES = ['-wal', '-shm', '-journal']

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

    const tables = new Set(
      (
        testDb
          .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
          .all() as { name: string }[]
      ).map((table) => table.name)
    )

    const isInventoryDatabase = REQUIRED_TABLES.every(
      (table) => tables.has(table)
    )

    if (!isInventoryDatabase) {
      return {
        valid: false,
        error:
          'The selected file is a SQLite database, but it is not an inventory backup.'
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

function removeJournalFiles(): void {
  for (const suffix of JOURNAL_SUFFIXES) {
    fs.rmSync(`${dbPath}${suffix}`, {
      force: true
    })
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

  // 1. Validate the backup before touching the current database
  const validation = validateDatabase(sourcePath)

  if (!validation.valid) {
    throw new Error(
      validation.error || 'Invalid database backup.'
    )
  }

  // 2. Create a safety backup of the current database
  const timestamp = new Date()
    .toISOString()
    .replace(/[:.]/g, '-')

  const safetyBackupPath = path.join(
    path.dirname(dbPath),
    `inventory-before-restore-${timestamp}.db`
  )

  await backupDatabase(safetyBackupPath)

  // 3. Stage a copy next to the active database and validate the copy.
  //    The active database stays untouched if anything fails here.
  const stagedPath = path.join(
    path.dirname(dbPath),
    `inventory-restore-${process.pid}-${Date.now()}.tmp`
  )

  try {
    fs.copyFileSync(sourcePath, stagedPath)

    const stagedValidation = validateDatabase(stagedPath)

    if (!stagedValidation.valid) {
      throw new Error(
        stagedValidation.error ||
          'The copied backup failed validation.'
      )
    }

    // 4. Swap the files while the connection is closed. The rename is
    //    atomic on the same volume, so a crash cannot leave a half-written
    //    active database behind.
    closeDatabase()
    removeJournalFiles()

    try {
      fs.renameSync(stagedPath, dbPath)
    } catch (error) {
      reopenDatabase()
      throw error
    }

    removeJournalFiles()
  } finally {
    fs.rmSync(stagedPath, {
      force: true
    })
  }

  // 5. Reopen so the app stays usable if the relaunch is prevented
  reopenDatabase()

  return safetyBackupPath
}
