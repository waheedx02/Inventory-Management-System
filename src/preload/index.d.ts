import { CustomAPI } from './index'

declare global {
  interface ElectronAPI {}

  interface Window {
    electron: ElectronAPI
    api: CustomAPI
  }
}
