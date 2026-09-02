import { app, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { initDatabase } from './db'
import { getProducts, addProduct, deleteProduct, processOrder, updateProduct } from './products'
import { getCategories, addCategory, deleteCategory, } from './categories'

function createWindow(): void {
  // Initialize SQLite database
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

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.electron')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // Register IPC database channels
  ipcMain.handle('products:get', () => getProducts())
  ipcMain.handle('products:add', (_, product) => addProduct(product))
  ipcMain.handle('products:delete', (_, id) => deleteProduct(id))
  ipcMain.handle('products:update', (_, product) => updateProduct(product))

  ipcMain.handle('categories:get', () => getCategories())
  ipcMain.handle('categories:add', (_, name: string) => addCategory(name))
  ipcMain.handle('categories:delete', (_, id: number) => deleteCategory(id))
 
  ipcMain.handle('orders:process', (_, cart) => processOrder(cart))

  createWindow()
})