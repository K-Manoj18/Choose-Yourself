// Completions + dashboard + calendar + statistics services.
import { useAuth } from './useAuth'

export function useCompletions() {
  const { authHeader } = useAuth()

  async function complete(id: string, date: string, extra: Record<string, unknown> = {}) {
    return await $fetch(`/api/v1/activities/${id}/completions/${date}`, {
      method: 'PUT',
      headers: authHeader(),
      body: extra
    })
  }

  async function undo(id: string, date: string) {
    return await $fetch(`/api/v1/activities/${id}/completions/${date}`, {
      method: 'DELETE',
      headers: authHeader()
    })
  }

  return { complete, undo }
}

export function useTracking() {
  return useCompletions()
}

export function useDashboard() {
  const { authHeader } = useAuth()
  async function load(date?: string, timezone?: string) {
    return await $fetch('/api/v1/dashboard', { headers: authHeader(), query: { date, timezone } })
  }
  return { load }
}

export function useCalendar() {
  const { authHeader } = useAuth()
  async function load(from: string, to: string) {
    return await $fetch('/api/v1/calendar', { headers: authHeader(), query: { from, to } })
  }
  return { load }
}

export function useStatistics() {
  const { authHeader } = useAuth()
  async function load(timezone?: string) {
    return await $fetch('/api/v1/statistics', { headers: authHeader(), query: { timezone } })
  }
  return { load }
}