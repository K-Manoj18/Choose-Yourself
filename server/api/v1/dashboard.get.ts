import { getUserIdFromEvent, requireSupabaseAdmin, apiError } from '../../utils/supabase'
import { isValidDateString, todayInTimezone } from '../../../utils/dates'
import { isScheduledOn } from '../../../utils/scheduling'
import { calculateStreaks } from '../../../utils/streak'

export default defineEventHandler(async (event) => {
  const admin = requireSupabaseAdmin()
  const userId = await getUserIdFromEvent(event)
  if (!userId) apiError('UNAUTHORIZED', 'Authentication required.', 401)
  const query = getQuery(event)
  const tz = typeof query.timezone === 'string' && query.timezone ? query.timezone : 'UTC'
  let date = typeof query.date === 'string' && isValidDateString(query.date) ? query.date : todayInTimezone(tz)
  if (!isValidDateString(date)) date = todayInTimezone('UTC')
  const today = todayInTimezone(tz)

  const { data: activities, error } = await admin.from('activities').select('*').eq('user_id', userId!).is('deleted_at', null).is('archived_at', null)
  if (error) apiError('DB_ERROR', error.message, 500)

  const items: Array<Record<string, unknown>> = []
  let completed = 0
  let missed = 0
  for (const a of activities || []) {
    const { data: completions } = await admin.from('activity_completions').select('completion_date').eq('activity_id', a.id)
    const dates = (completions || []).map((c: { completion_date: string }) => c.completion_date)
    const { data: versions } = await admin.from('activity_schedule_versions').select('*').eq('activity_id', a.id).order('valid_from')
    const scheduled = isScheduledOn(a, date, null) || (versions && versions.length > 0 ? isScheduledWithVersions(a, date, versions) : false)
    // Determine eligibility using applicable version:
    const eligible = versions && versions.length > 0 ? isScheduledWithVersions(a, date, versions) : isScheduledOn(a, date, null)
    if (!eligible && !dates.includes(date)) continue
    // Eligibility above already handles versions; keep `scheduled` consistent:
    void scheduled
    const done = dates.includes(date)
    const stats = calculateStreaks({ activity: a, completionDates: dates, today, versions: versions || [] })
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

function isScheduledWithVersions(
  a: { schedule_type: 'daily' | 'selected_days' | 'once'; start_date: string; end_date: string | null; scheduled_days?: number[] | null },
  date: string,
  versions: Array<{ schedule_type: 'daily' | 'selected_days' | 'once'; scheduled_days: number[] | null; valid_from: string; valid_to: string | null }>
): boolean {
  let override: { schedule_type: typeof a.schedule_type; scheduled_days: number[] | null } | null = null
  const sorted = [...versions].sort((x, y) => (x.valid_from < y.valid_from ? -1 : 1))
  for (const v of sorted) {
    if (v.valid_from <= date && (!v.valid_to || date <= v.valid_to)) return isScheduledOn(a, date, { schedule_type: v.schedule_type, scheduled_days: v.scheduled_days })
    if (v.valid_from <= date) override = { schedule_type: v.schedule_type, scheduled_days: v.scheduled_days }
  }
  return isScheduledOn(a, date, override)
}
