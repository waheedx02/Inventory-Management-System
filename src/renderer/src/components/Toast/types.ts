import type { ToastType } from '../../stores/toastStore'

export interface ToastItemProps {
  id: string
  type: ToastType
  message: string
  duration: number
  onClose: (id: string) => void
}