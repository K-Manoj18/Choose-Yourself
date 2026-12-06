export interface AppNotification {
  type: 'success' | 'info' | 'warning' | 'error'
  message: string
  closable: boolean
  duration: number
}

let clearTimer: ReturnType<typeof setTimeout> | null = null

export function useNotification() {
  const notification = useState<AppNotification>('cy-notification', () => ({
    type: 'info',
    message: '',
    closable: true,
    duration: 4500
  }))

  const clearNotification = () => {
    if (clearTimer) {
      clearTimeout(clearTimer)
      clearTimer = null
    }
    notification.value = {
      type: 'info',
      message: '',
      closable: true,
      duration: 4500
    }
  }

  const showNotification = (
    type: 'success' | 'info' | 'warning' | 'error',
    message: string,
    options?: { closable?: boolean; duration?: number }
  ) => {
    const duration = options?.duration ?? 4500
    notification.value = {
      type,
      message,
      closable: options?.closable ?? true,
      duration
    }
    if (clearTimer) clearTimeout(clearTimer)
    if (duration > 0) {
      clearTimer = setTimeout(() => {
        clearNotification()
      }, duration)
    }
  }

  return { notification, showNotification, clearNotification }
}
