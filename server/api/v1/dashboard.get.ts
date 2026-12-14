import { getUserIdFromEvent, requireSupabaseAdmin, apiError } from '../../utils/supabase'
import { groupByActivityId, isScheduledWithVersions } from '../../utils/activityQueries'
import { isValidDateString, todayInTimezone } from '../../../utils/dates'
import { calculateStreaks } from '../../../utils/streak'
import type { Activity, ScheduleVersion } from '../../../utils/types'

export default defineEventHandler(async (event) => {
  const admin = requireSupabaseAdmin()
  const userId = await getUserIdFromEvent(event)
  if (!userId) apiError('UNAUTHORIZED', 'Authentication required.', 401)
  const query = getQuery(event)
  const tz = typeof query.timezone === 'string' && query.timezone ? query.timezone : 'UTC'
  let date = typeof query.date === 'string' && isValidDateString(query.date) ? query.date : todayInTimezone(tz)
  if (!isValidDateString(date)) date = todayInTimezone('UTC')
  const today = todayInTimezone(tz)

  const { data: activitiesData, error } = await admin
    .from('activities')
    .select('*')
    .eq('user_id', userId!)
    .is('deleted_at', null)
    .is('archived_at', null)
  if (error) apiError('DB_ERROR', error.message, 500)

  const activities = (activitiesData || []) as Activity[]
  const ids = activities.map((a) => a.id)

  let completionRows: Array<{ activity_id: string; completion_date: string }> = []
  let versionRows: ScheduleVersion[] = []
  if (ids.length > 0) {
    const [completionsRes, versionsRes] = await Promise.all([
      admin.from('activity_completions').select('activity_id, completion_date').in('activity_id', ids),
      admin
        .from('activity_schedule_versions')
        .select('*')
        .in('activity_id', ids)
        .order('valid_from')
    ])
    if (completionsRes.error) apiError('DB_ERROR', completionsRes.error.message, 500)
    if (versionsRes.error) apiError('DB_ERROR', versionsRes.error.message, 500)
    completionRows = (completionsRes.data || []) as Array<{ activity_id: string; completion_date: string }>
    versionRows = (versionsRes.data || []) as ScheduleVersion[]
  }

  const completionsByActivity = groupByActivityId(completionRows)
  const versionsByActivity = groupByActivityId(versionRows)

  const items: Array<Record<string, unknown>> = []
  let completed = 0
  let missed = 0
  for (const a of activities) {
    const dates = (completionsByActivity.get(a.id) || []).map((c) => c.completion_date)
    const versions = versionsByActivity.get(a.id) || []
    const eligible = isScheduledWithVersions(a, date, versions)
    if (!eligible && !dates.includes(date)) continue

    const done = dates.includes(date)
    const stats = calculateStreaks({ activity: a, completionDates: dates, today, versions })
    const isMissed = eligible && !done && date < today
    const isPending = eligible && !done && date >= today
    if (done) completed += 1
    else if (isMissed) missed += 1
    items.push({
      ...a,
      completed: done,
      current_streak: stats.current_streak,
      longest_streak: stats.longest_streak,
      is_scheduled: eligible,
      is_missed: isMissed,
      is_pending: isPending
    })
  }
  const schedCount = items.length
  const pending = schedCount - completed - missed
  return {
    date,
    timezone: tz,
    summary: {
      scheduled: schedCount,
      completed,
      pending: Math.max(pending, 0),
      missed,
      completion_rate: schedCount ? Math.round((completed / schedCount) * 100) : 0
    },
    activities: items
  }
})
