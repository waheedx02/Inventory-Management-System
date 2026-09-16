import {
  AlertCircle,
  CheckCircle2,
  Info,
  TriangleAlert,
  X
} from 'lucide-react'

import type { ToastItemProps } from './types'

const toastConfig = {
  success: {
    icon: CheckCircle2,
    container:
      'border-emerald-200 bg-emerald-50',
    iconColor: 'text-emerald-600',
    textColor: 'text-emerald-800'
  },

  error: {
    icon: AlertCircle,
    container:
      'border-red-200 bg-red-50',
    iconColor: 'text-red-600',
    textColor: 'text-red-800'
  },

  warning: {
    icon: TriangleAlert,
    container:
      'border-amber-200 bg-amber-50',
    iconColor: 'text-amber-600',
    textColor: 'text-amber-800'
  },

  info: {
    icon: Info,
    container:
      'border-blue-200 bg-blue-50',
    iconColor: 'text-blue-600',
    textColor: 'text-blue-800'
  }
} as const

export function ToastItem({
  id,
  type,
  message,
  duration,
  onClose
}: ToastItemProps): JSX.Element {
  const config = toastConfig[type]
  const Icon = config.icon

  return (
    <div
      className={`
        pointer-events-auto
        w-full max-w-sm
        overflow-hidden
        rounded-xl
        border
        shadow-lg
        ${config.container}
      `}
      role="alert"
    >
      <div className="flex items-start gap-3 p-4">
        <Icon
          size={19}
          className={`mt-0.5 shrink-0 ${config.iconColor}`}
        />

        <p
          className={`
            flex-1
            text-sm
            font-medium
            leading-5
            ${config.textColor}
          `}
        >
          {message}
        </p>

        <button
          type="button"
          onClick={() => onClose(id)}
          aria-label="Close notification"
          className={`
            shrink-0
            rounded-md
            p-0.5
            transition-colors
            ${config.textColor}
            opacity-60
            hover:opacity-100
            cursor-pointer
          `}
        >
          <X size={16} />
        </button>
      </div>

      <div className="h-0.5 bg-black/5">
        <div
          className="h-full origin-left animate-toast-progress"
          style={{
            animationDuration: `${duration}ms`
          }}
        />
      </div>
    </div>
  )
}

export default ToastItem