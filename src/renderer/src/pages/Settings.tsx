import { useEffect, useState } from 'react'
import {
  Database,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  FolderOpen,
  AlertTriangle,
  Copy
} from 'lucide-react'

type Status = {
  type: 'success' | 'error'
  message: string
} | null

export function Settings(): JSX.Element {
  const [databasePath, setDatabasePath] = useState('')
  const [isBackingUp, setIsBackingUp] = useState(false)
  const [isRestoring, setIsRestoring] = useState(false)
  const [status, setStatus] = useState<Status>(null)
  const [showRestoreConfirm, setShowRestoreConfirm] = useState(false)
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadDatabasePath()
  }, [])

  async function loadDatabasePath(): Promise<void> {
    try {
      const path = await window.api.database.getPath()
      setDatabasePath(path)
    } catch (error) {
      console.error('Failed to get database path:', error)

      setStatus({
        type: 'error',
        message: 'Failed to load database location.'
      })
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
          message:
            result.error || 'Failed to create database backup.'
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
        message:
          'Something went wrong while creating the backup.'
      })
    } finally {
      setIsBackingUp(false)
    }
  }

  function handleRestoreClick(): void {
    setStatus(null)
    setShowRestoreConfirm(true)
  }

  async function confirmRestore(): Promise<void> {
    setIsRestoring(true)
    setStatus(null)

    try {
      const result = await window.api.database.restore()

      if (result.canceled) {
        setShowRestoreConfirm(false)
        return
      }

      if (!result.success) {
        setShowRestoreConfirm(false)

        setStatus({
          type: 'error',
          message:
            result.error || 'Failed to restore database.'
        })

        return
      }

      /*
       * The main process should relaunch the Electron app
       * after a successful restore.
       *
       * Therefore, normally the application will close/relaunch
       * before this success message becomes visible.
       */
      setShowRestoreConfirm(false)

      setStatus({
        type: 'success',
        message: 'Database restored successfully.'
      })
    } catch (error) {
      console.error('Restore failed:', error)

      setStatus({
        type: 'error',
        message:
          'Something went wrong while restoring the database.'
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
          Manage your inventory database, backups, and data
          restoration.
        </p>
      </div>

      {/* Database Location */}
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
                This is where your inventory data is stored
                locally.
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-5">
          <button
            type="button"
            onClick={async () => {
              if (!databasePath) return;

              await navigator.clipboard.writeText(databasePath);
              setCopied(true);

              setTimeout(() => {
                setCopied(false);
              }, 1500);
            }}
            disabled={!databasePath}
            title="Click to copy database location"
            className="w-full flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg text-left hover:bg-slate-100 hover:border-slate-300 transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FolderOpen
              size={17}
              className="text-slate-400 shrink-0"
            />

            <p
              className="flex-1 text-sm text-slate-600 break-all"
              title={databasePath}
            >
              {databasePath || "Loading database location..."}
            </p>

            {copied ? (
              <span className="text-xs font-medium text-emerald-600">
                Copied!
              </span>
            ) : (
              <Copy
                size={16}
                className="text-slate-400 shrink-0"
              />
            )}
          </button>
        </div>
      </section>

      {/* Backup Database */}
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
                Create a copy of your current inventory
                database.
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

      {/* Restore Database */}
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
                Restore your inventory from a previous
                database backup.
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
            onClick={handleRestoreClick}
            disabled={isBackingUp || isRestoring}
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload size={17} />
            Restore Database
          </button>
        </div>

        <div className="px-6 py-4 bg-amber-50 border-t border-amber-100">
          <div className="flex items-start gap-2">
            <AlertTriangle
              size={15}
              className="text-amber-600 mt-0.5 shrink-0"
            />

            <p className="text-xs text-amber-700 leading-5">
              Restoring a database replaces the current
              inventory data. A safety backup of your current
              database will be created automatically before
              restoration.
            </p>
          </div>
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

      {/* Restore Confirmation Modal */}
      {showRestoreConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs px-4"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !isRestoring
            ) {
              setShowRestoreConfirm(false)
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="restore-database-title"
            className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden"
          >
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex items-center justify-center w-11 h-11 rounded-full bg-amber-50 border border-amber-100 shrink-0">
                  <AlertTriangle
                    size={22}
                    className="text-amber-600"
                  />
                </div>

                <div>
                  <h3
                    id="restore-database-title"
                    className="text-lg font-bold text-slate-800"
                  >
                    Restore Database?
                  </h3>

                  <p className="mt-2 text-sm text-slate-500 leading-5">
                    This will replace your current inventory
                    data with the selected backup.
                  </p>

                  <p className="mt-3 text-sm text-slate-500 leading-5">
                    Your current database will automatically
                    be backed up before the restore begins.
                  </p>

                  <p className="mt-3 text-sm font-medium text-amber-700 leading-5">
                    The application will restart after a
                    successful restore.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
              <button
                type="button"
                onClick={() =>
                  setShowRestoreConfirm(false)
                }
                disabled={isRestoring}
                className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmRestore}
                disabled={isRestoring}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isRestoring && (
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                )}

                {isRestoring
                  ? 'Restoring...'
                  : 'Restore Database'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Settings