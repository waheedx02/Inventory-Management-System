import { create } from 'zustand'

export type ToastType =
  | 'success'
  | 'error'
  | 'warning'
  | 'info'

export interface Toast {
  id: string
  type: ToastType
  message: string
  duration: number
}

interface ToastStore {
  toasts: Toast[]

  addToast: (
    type: ToastType,
    message: string,
    duration?: number
  ) => void

  removeToast: (
    id: string
  ) => void

  success: (
    message: string,
    duration?: number
  ) => void

  error: (
    message: string,
    duration?: number
  ) => void

  warning: (
    message: string,
    duration?: number
  ) => void

  info: (
    message: string,
    duration?: number
  ) => void

  clearAll: () => void
}

const generateToastId = (): string => {
  return `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 9)}`
}

export const useToastStore =
  create<ToastStore>((set) => ({
    toasts: [],

    addToast: (
      type,
      message,
      duration = 4000
    ) => {
      const id = generateToastId()

      set((state) => ({
        toasts: [
          ...state.toasts,
          {
            id,
            type,
            message,
            duration
          }
        ]
      }))
    },

    removeToast: (id) => {
      set((state) => ({
        toasts: state.toasts.filter(
          (toast) => toast.id !== id
        )
      }))
    },

    success: (message, duration = 4000) => {
      const id = generateToastId()

      set((state) => ({
        toasts: [
          ...state.toasts,
          {
            id,
            type: 'success',
            message,
            duration
          }
        ]
      }))
    },

    error: (message, duration = 5000) => {
      const id = generateToastId()

      set((state) => ({
        toasts: [
          ...state.toasts,
          {
            id,
            type: 'error',
            message,
            duration
          }
        ]
      }))
    },

    warning: (message, duration = 4500) => {
      const id = generateToastId()

      set((state) => ({
        toasts: [
          ...state.toasts,
          {
            id,
            type: 'warning',
            message,
            duration
          }
        ]
      }))
    },

    info: (message, duration = 4000) => {
      const id = generateToastId()

      set((state) => ({
        toasts: [
          ...state.toasts,
          {
            id,
            type: 'info',
            message,
            duration
          }
        ]
      }))
    },

    clearAll: () => {
      set({
        toasts: []
      })
    }
  }))

export const toast = {
  success: (
    message: string,
    duration?: number
  ): void => {
    useToastStore
      .getState()
      .success(message, duration)
  },

  error: (
    message: string,
    duration?: number
  ): void => {
    useToastStore
      .getState()
      .error(message, duration)
  },

  warning: (
    message: string,
    duration?: number
  ): void => {
    useToastStore
      .getState()
      .warning(message, duration)
  },

  info: (
    message: string,
    duration?: number
  ): void => {
    useToastStore
      .getState()
      .info(message, duration)
  }
}