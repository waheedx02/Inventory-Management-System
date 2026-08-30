/// <reference types="vite/client" />

import { CustomAPI } from '../../preload/index'

declare global {
  interface Window {
    api: CustomAPI
  }
}