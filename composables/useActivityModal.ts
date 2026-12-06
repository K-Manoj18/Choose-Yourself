// Global Activity Modal state for Floating Action Button (FAB)
export function useActivityModal() {
  const isOpen = useState<boolean>('cy-activity-modal-open', () => false)
  const initialData = useState<Record<string, any> | null>('cy-activity-modal-initial', () => null)
  const refreshKey = useState<number>('cy-activity-modal-refresh', () => 0)

  function open(initial?: Record<string, any> | null) {
    initialData.value = initial ?? null
    isOpen.value = true
  }

  function close() {
    isOpen.value = false
    initialData.value = null
  }

  function notifySaved() {
    refreshKey.value++
  }

  return { isOpen, initialData, refreshKey, open, close, notifySaved }
}
