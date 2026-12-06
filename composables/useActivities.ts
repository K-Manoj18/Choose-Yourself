// Activities service: talks to Nuxt server routes (which enforce auth + ownership).
import type { Activity } from '~/utils/types'
import { useAuth } from './useAuth'

export function useActivities() {
  const { authHeader, configured } = useAuth()
  const activities = useState<Activity[]>('activities', () => [])
  const loading = useState('activities-loading', () => false)
  const error = useState<string | null>('activities-error', () => null)

  async function fetchAll(includeArchived = false) {
    if (!configured.value) {
      activities.value = []
      return []
    }
    loading.value = true
    error.value = null
    try {
      const data = await $fetch<{ activities: Activity[] }>('/api/v1/activities', {
        headers: authHeader(),
        query: includeArchived ? { include: 'archived' } : {}
      })
      activities.value = data.activities || []
      return activities.value
    } catch (e: unknown) {
      error.value = normErr(e)
      return []
    } finally {
      loading.value = false
    }
  }

  async function create(payload: Record<string, unknown>) {
    const data = await $fetch<{ activity: Activity }>('/api/v1/activities', {
      method: 'POST',
      headers: authHeader(),
      body: payload
    })
    activities.value = [data.activity, ...activities.value]
    return data.activity
  }

  async function update(id: string, payload: Record<string, unknown>) {
    const data = await $fetch<{ activity: Activity }>(`/api/v1/activities/${id}`, {
      method: 'PATCH',
      headers: authHeader(),
      body: payload
    })
    activities.value = activities.value.map((a) => (a.id === id ? data.activity : a))
    return data.activity
  }

  async function archive(id: string) {
    const data = await $fetch<{ activity: Activity }>(`/api/v1/activities/${id}/archive`, {
      method: 'POST',
      headers: authHeader()
    })
    activities.value = activities.value.filter((a) => a.id !== id)
    return data.activity
  }

  async function restore(id: string) {
    const data = await $fetch<{ activity: Activity }>(`/api/v1/activities/${id}/restore`, {
      method: 'POST',
      headers: authHeader()
    })
    activities.value = [data.activity, ...activities.value]
    return data.activity
  }

  async function remove(id: string) {
    await $fetch(`/api/v1/activities/${id}`, { method: 'DELETE', headers: authHeader(), query: { confirm: 'true' } })
    activities.value = activities.value.filter((a) => a.id !== id)
  }

  return { activities, loading, error, fetchAll, create, update, archive, restore, remove }
}

export function normErr(e: unknown): string {
  if (typeof e === 'object' && e !== null) {
    const d = (e as { data?: { error?: { message?: string } }; message?: string }).data?.error?.message
    if (d) return d
    const m = (e as { message?: string }).message
    if (m) return m
  }
  return 'Something went wrong.'
}
