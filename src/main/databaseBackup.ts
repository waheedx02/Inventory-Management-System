import fs from 'fs'
import path from 'path'
import { db, dbPath } from './database'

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