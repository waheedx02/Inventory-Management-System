import { useEffect } from 'react'

import {
  useToastStore
} from '../../stores/toastStore'

import ToastItem from './ToastItem'

export function ToastContainer(): JSX.Element {
  const toasts = useToastStore(
    (state) => state.toasts
  )

  const removeToast = useToastStore(
    (state) => state.removeToast
  )

  useEffect(() => {
    const timers = toasts.map((toast) => {
      return window.setTimeout(() => {
        removeToast(toast.id)
      }, toast.duration)
    })

    return () => {
      timers.forEach((timer) => {
        window.clearTimeout(timer)
      })
    }
  }, [toasts, removeToast])

  return (
    <div
      className="
        pointer-events-none
        fixed
        top-5
        right-5
        z-[9999]
        flex
        w-[calc(100%-2rem)]
        max-w-sm
        flex-col
        gap-3
      "
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          id={toast.id}
          type={toast.type}
          message={toast.message}
          duration={toast.duration}
          onClose={removeToast}
        />
      ))}
    </div>
  )
}

export default ToastContainer