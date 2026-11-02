import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { closeDatabase, initDatabase } from './database'
import { getProducts, getArchivedProducts, addProduct, deleteProduct, updateProduct, archiveProduct, restoreProduct, hasOrderHistory } from './products'
import { getCategories,  addCategory, deleteCategory } from './categories'
import { processOrder, getOrders, getOrderById } from './orders'
import { backupDatabase, getDatabasePath, restoreDatabase } from './databaseBackup'
import { getSuppliers, getArchivedSuppliers, getSupplierById, addSupplier, updateSupplier, deleteSupplier, archiveSupplier, restoreSupplier, hasPurchaseHistory } from './suppliers'
import { getPurchases, getPurchaseById, getPurchasesBySupplier, createPurchase } from './purchase'

function createWindow(): void {
  initDatabase()

  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.on('will-quit', () => {
  closeDatabase()
})

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.electron')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  ipcMain.handle('products:getAll', () => getProducts())
  ipcMain.handle('products:add', (_, product) => addProduct(product))
  ipcMain.handle('products:delete', (_, id) => deleteProduct(id))
  ipcMain.handle('products:update', (_, product) => updateProduct(product))
  ipcMain.handle('products:getArchived', () => getArchivedProducts())
  ipcMain.handle('products:archive', (_, id) => archiveProduct(id))
  ipcMain.handle('products:restore', (_, id) => restoreProduct(id))
  ipcMain.handle('products:hasOrderHistory',(_, id: number) => hasOrderHistory(id))
  
  ipcMain.handle('categories:get', () => getCategories())
  ipcMain.handle('categories:add', (_, name: string) => addCategory(name))
  ipcMain.handle('categories:delete', (_, id: number) => deleteCategory(id))

  ipcMain.handle('orders:process', (_, cart, printed) => processOrder(cart, printed))
  ipcMain.handle('orders:get', () => getOrders())
  ipcMain.handle('orders:getById', (_, id: number) => getOrderById(id))

  ipcMain.handle('suppliers:getAll', () => {
    return getSuppliers()
  })
  ipcMain.handle('suppliers:getArchived', () => {
    return getArchivedSuppliers()
  })
  ipcMain.handle(
    'suppliers:getById',
    (_, id: number) => {
      return getSupplierById(id)
    }
  )
  ipcMain.handle(
    'suppliers:add',
    (_, supplier) => {
      return addSupplier(supplier)
    }
  )
  ipcMain.handle(
    'suppliers:update',
    (_, id: number, supplier) => {
      return updateSupplier(id, supplier)
    }
  )
  ipcMain.handle(
    'suppliers:delete',
    (_, id: number) => {
      return deleteSupplier(id)
    }
  )
  ipcMain.handle(
    'suppliers:archive',
    (_, id: number) => {
      return archiveSupplier(id)
    }
  )
  ipcMain.handle(
    'suppliers:restore',
    (_, id: number) => {
      return restoreSupplier(id)
    }
  )
  ipcMain.handle(
    'suppliers:hasPurchaseHistory',
    (_, id: number) => {
      return hasPurchaseHistory(id)
    }
  )

  ipcMain.handle('purchases:getAll', () => {
    return getPurchases()
  })
  ipcMain.handle('purchases:getById', (_, id: number) => {
    return getPurchaseById(id)
  })
  ipcMain.handle(
    'purchases:getBySupplier',
    (_, supplierId: number) => {
      return getPurchasesBySupplier(supplierId)
    }
  )
  ipcMain.handle(
    'purchases:create',
    (_, purchase) => {
      return createPurchase(purchase)
    }
  )

  ipcMain.handle('database:getPath', () => {
    return getDatabasePath()
  })
  ipcMain.handle('database:backup', async () => {
    const result = await dialog.showSaveDialog({
      title: 'Backup Inventory Database',
      defaultPath: 'inventory-backup.db',
      filters: [
        {
          name: 'SQLite Database',
          extensions: ['db']
        }
      ]
    })

    if (result.canceled || !result.filePath) {
      return {
        success: false,
        canceled: true
      }
    }

    try {
      await backupDatabase(result.filePath)

      return {
        success: true,
        path: result.filePath
      }
    } catch (error) {
      console.error('Database backup failed:', error)

      return {
        success: false,
        canceled: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to create database backup.'
      }
    }
  })
  ipcMain.handle('database:restore', async () => {
    const result = await dialog.showOpenDialog({
      title: 'Restore Inventory Database',
      properties: ['openFile'],
      filters: [
        {
          name: 'SQLite Database',
          extensions: ['db']
        }
      ]
    })

    if (result.canceled || !result.filePaths[0]) {
      return {
        success: false,
        canceled: true
      }
    }

    try {
      const safetyBackupPath = await restoreDatabase(
        result.filePaths[0]
      )

      // Reply to the renderer first, then restart the app.
      setTimeout(() => {
        app.relaunch()
        app.quit()
      }, 250)

      return {
        success: true,
        canceled: false,
        safetyBackupPath
      }
    } catch (error) {
      console.error('Database restore failed:', error)

      return {
        success: false,
        canceled: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to restore database.'
      }
    }
  })


  createWindow()
})