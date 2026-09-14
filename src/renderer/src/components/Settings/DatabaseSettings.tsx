import { useEffect, useState } from 'react'
import {
  Database,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  FolderOpen
} from 'lucide-react'

type Status = {
  type: 'success' | 'error'
  message: string
} | null

export function DatabaseSettings(): JSX.Element {
  const [databasePath, setDatabasePath] = useState('')
  const [isBackingUp, setIsBackingUp] = useState(false)
  const [isRestoring, setIsRestoring] = useState(false)
  const [status, setStatus] = useState<Status>(null)

  useEffect(() => {
    loadDatabasePath()
  }, [])

  async function loadDatabasePath(): Promise<void> {
    try {
      const path = await window.api.database.getPath()
      setDatabasePath(path)
    } catch (error) {
      console.error('Failed to get database path:', error)
    }
  }

  async function handleBackup(): Promise<void> {
    setIsBackingUp(true)
    setStatus(null)

    try {
      const result = await window.api.database.backup()

      if (result.canceled) {
        return
      }

      if (!result.success) {
        setStatus({
          type: 'error',
          message: result.error || 'Failed to create database backup.'
        })
        return
      }

      setStatus({
        type: 'success',
        message: 'Database backup created successfully.'
      })
    } catch (error) {
      console.error('Backup failed:', error)

      setStatus({
        type: 'error',
        message: 'Something went wrong while creating the backup.'
      })
    } finally {
      setIsBackingUp(false)
    }
  }

  async function handleRestore(): Promise<void> {
    setIsRestoring(true)
    setStatus(null)

    try {
      // Restore IPC will be added next.
      const result = await window.api.database.restore()

      if (result.canceled) {
        return
      }

      if (!result.success) {
        setStatus({
          type: 'error',
          message: result.error || 'Failed to restore database.'
        })
        return
      }

      setStatus({
        type: 'success',
        message: 'Database restored successfully. Please restart the application.'
      })
    } catch (error) {
      console.error('Restore failed:', error)

      setStatus({
        type: 'error',
        message: 'Something went wrong while restoring the database.'
      })
    } finally {
      setIsRestoring(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-slate-800">
          Database
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Manage your inventory database, backups, and data restoration.
        </p>
      </div>

      {/* Database location */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200">
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-slate-100">
              <Database
                size={20}
                className="text-slate-600"
              />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Database Location
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                This is where your inventory data is stored locally.
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-5">
          <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
            <FolderOpen
              size={17}
              className="text-slate-400 shrink-0"
            />

            <p
              className="text-sm text-slate-600 break-all"
              title={databasePath}
            >
              {databasePath || 'Loading database location...'}
            </p>
          </div>
        </div>
      </section>

      {/* Backup */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200">
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-50">
              <Download
                size={20}
                className="text-blue-600"
              />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Backup Database
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Create a copy of your current inventory database.
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-5 flex items-center justify-between gap-6">
          <div>
            <p className="text-sm font-medium text-slate-700">
              Create a backup
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Choose where you want to save the backup file.
            </p>
          </div>

          <button
            type="button"
            onClick={handleBackup}
            disabled={isBackingUp || isRestoring}
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isBackingUp ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Download size={17} />
                Backup Database
              </>
            )}
          </button>
        </div>
      </section>

      {/* Restore */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200">
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-amber-50">
              <Upload
                size={20}
                className="text-amber-600"
              />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Restore Database
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Restore your inventory from a previous database backup.
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-5 flex items-center justify-between gap-6">
          <div>
            <p className="text-sm font-medium text-slate-700">
              Restore from backup
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Select a previously created inventory backup.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRestore}
            disabled={isBackingUp || isRestoring}
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isRestoring ? (
              <>
                <span className="w-4 h-4 border-2 border-slate-300 border-t-slate-700 rounded-full animate-spin" />
                Restoring...
              </>
            ) : (
              <>
                <Upload size={17} />
                Restore Database
              </>
            )}
          </button>
        </div>

        <div className="px-6 py-4 bg-amber-50 border-t border-amber-100">
          <p className="text-xs text-amber-700 leading-5">
            Restoring a database replaces the current inventory data.
            Make sure you have a recent backup before continuing.
          </p>
        </div>
      </section>

      {/* Status */}
      {status && (
        <div
          className={`flex items-start gap-3 p-4 rounded-lg border ${
            status.type === 'success'
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-red-50 border-red-200'
          }`}
        >
          {status.type === 'success' ? (
            <CheckCircle2
              size={18}
              className="text-emerald-600 mt-0.5 shrink-0"
            />
          ) : (
            <AlertCircle
              size={18}
              className="text-red-600 mt-0.5 shrink-0"
            />
          )}

          <p
            className={`text-sm ${
              status.type === 'success'
                ? 'text-emerald-700'
                : 'text-red-700'
            }`}
          >
            {status.message}
          </p>
        </div>
      )}
    </div>
  )
}