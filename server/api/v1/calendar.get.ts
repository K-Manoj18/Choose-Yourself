import { getUserIdFromEvent, requireSupabaseAdmin, apiError } from '../../utils/supabase'
import { groupByActivityId, isScheduledWithVersions, type VersionLike } from '../../utils/activityQueries'
import { addDays, diffDays, isValidDateString } from '../../../utils/dates'
import type { Activity } from '../../../utils/types'

const MAX_RANGE = 93 // ~3 months

export default defineEventHandler(async (event) => {
  const admin = requireSupabaseAdmin()
  const userId = await getUserIdFromEvent(event)
  if (!userId) apiError('UNAUTHORIZED', 'Authentication required.', 401)
  const query = getQuery(event)
  const from = typeof query.from === 'string' ? query.from : null
  const to = typeof query.to === 'string' ? query.to : null
  if (!from || !to || !isValidDateString(from) || !isValidDateString(to)) apiError('INVALID_RANGE', 'from and to must be YYYY-MM-DD.', 422)
  if (to! < from!) apiError('INVALID_RANGE', 'to cannot be before from.', 422)
  if (diffDays(from!, to!) > MAX_RANGE) apiError('RANGE_TOO_LARGE', `Max range is ${MAX_RANGE} days.`, 422)

  const { data: activitiesData, error } = await admin
    .from('activities')
    .select('*')
    .eq('user_id', userId!)
    .is('deleted_at', null)
  if (error) apiError('DB_ERROR', error.message, 500)

  const activities = (activitiesData || []) as Activity[]
  const ids = activities.map((a) => a.id)

  let versionRows: VersionLike[] = []
  let completionRows: Array<{ activity_id: string; completion_date: string }> = []
  if (ids.length > 0) {
    const [versionsRes, completionsRes] = await Promise.all([
      admin
        .from('activity_schedule_versions')
        .select('activity_id, schedule_type, scheduled_days, valid_from, valid_to')
        .in('activity_id', ids),
      admin
        .from('activity_completions')
        .select('activity_id, completion_date')
        .in('activity_id', ids)
        .gte('completion_date', from!)
        .lte('completion_date', to!)
    ])
    if (versionsRes.error) apiError('DB_ERROR', versionsRes.error.message, 500)
    if (completionsRes.error) apiError('DB_ERROR', completionsRes.error.message, 500)
    versionRows = (versionsRes.data || []) as VersionLike[]
    completionRows = (completionsRes.data || []) as Array<{ activity_id: string; completion_date: string }>
  }

  const versionsByActivity = groupByActivityId(versionRows)
  const completedKeys = new Set(completionRows.map((c) => `${c.activity_id}:${c.completion_date}`))

  const days: Array<Record<string, unknown>> = []
  const total = diffDays(from!, to!)
  for (let i = 0; i <= total; i++) {
    const date = addDays(from!, i)
    let scheduled = 0
    let completed = 0
    for (const a of activities) {
      if (a.archived_at && date >= (a.archived_at as string).slice(0, 10)) continue
      const versions = versionsByActivity.get(a.id) || []
      if (!isScheduledWithVersions(a, date, versions)) continue
      scheduled += 1
      if (completedKeys.has(`${a.id}:${date}`)) completed += 1
    }
    days.push({
      date,
      scheduled,
      completed,
      pending: Math.max(scheduled - completed, 0),
      status: scheduled === 0 ? 'empty' : completed === scheduled ? 'complete' : completed > 0 ? 'partial' : 'pending'
    })
  }
  return { from, to, days }
})
