import { getUserIdFromEvent, requireSupabaseAdmin, apiError } from '../../../../../utils/supabase'
import { isValidDateString } from '../../../../../../utils/dates'
import { isScheduledOn } from '../../../../../../utils/scheduling'
import { calculateStreaks } from '../../../../../../utils/streak'

export default defineEventHandler(async (event) => {
  const admin = requireSupabaseAdmin()
  const userId = await getUserIdFromEvent(event)
  if (!userId) apiError('UNAUTHORIZED', 'Authentication required.', 401)
  const id = getRouterParam(event, 'id')
  const date = getRouterParam(event, 'date')
  if (!id || !date || !isValidDateString(date)) apiError('INVALID_DATE', 'Date must be YYYY-MM-DD.', 422)
  const activityId: string = id as string
  const day: string = date as string

  const { data: activity } = await admin.from('activities').select('*').eq('id', activityId).eq('user_id', userId!).single()
  if (!activity) apiError('NOT_FOUND', 'The requested activity could not be found.', 404)
  if (activity.archived_at) apiError('ARCHIVED', 'Archived activities cannot be completed. Restore first.', 422)

  const { data: versions } = await admin.from('activity_schedule_versions').select('*').eq('activity_id', activityId).order('valid_from')
  // Eligibility: must be scheduled for the date (using applicable version)
  const list = versions || []
  let override: { schedule_type: typeof activity.schedule_type; scheduled_days: number[] | null } | null = null
  if (list.length > 0) {
    const sorted = [...list].sort((a, b) => (a.valid_from < b.valid_from ? -1 : 1))
    for (const v of sorted) {
      if (v.valid_from <= day && (!v.valid_to || day <= v.valid_to)) {
        override = { schedule_type: v.schedule_type, scheduled_days: v.scheduled_days }
        break
      }
      if (v.valid_from <= day) override = { schedule_type: v.schedule_type, scheduled_days: v.scheduled_days }
    }
  }
  if (!isScheduledOn(activity, day, override)) apiError('NOT_SCHEDULED', 'Activity is not scheduled for this date.', 422)

  const body = await readBody(event).catch(() => ({}))
  const actual_value = body?.actual_value != null && body.actual_value !== '' ? Number(body.actual_value) : null
  if (actual_value != null && (!Number.isFinite(actual_value) || actual_value < 0)) apiError('INVALID_VALUE', 'actual_value must be a non-negative number.', 422)

  // Idempotent PUT: upsert on (activity_id, completion_date)
  const { data: existing } = await admin.from('activity_completions').select('*').eq('activity_id', activityId).eq('completion_date', day).single()
  if (existing) {
    const stats = await buildStats(admin, activity, activityId)
    return { activity_id: activityId, completion_date: day, completed: true, deduped: true, ...stats }
  }
  const { data: created, error } = await admin
    .from('activity_completions')
    .insert({ activity_id: activityId, completion_date: day, actual_value, notes: body?.notes ?? null })
    .select()
    .single()
  if (error) {
    // Unique violation from concurrent retry → treat as idempotent success
    if (error.code === '23505') {
      const stats = await buildStats(admin, activity, activityId)
      return { activity_id: activityId, completion_date: day, completed: true, deduped: true, ...stats }
    }
    apiError('DB_ERROR', error.message, 500)
  }
  await admin.from('activity_events').insert({ activity_id: activityId, user_id: userId!, event_type: 'completed', event_date: day })
  const stats = await buildStats(admin, activity, activityId)
  return { activity_id: activityId, completion_date: day, completed: true, completion: created, ...stats }
})

async function buildStats(admin: ReturnType<typeof requireSupabaseAdmin>, activity: { schedule_type: 'daily' | 'selected_days' | 'once'; start_date: string; end_date: string | null; scheduled_days?: number[] | null }, activityId: string) {
  const { data: completions } = await admin.from('activity_completions').select('completion_date').eq('activity_id', activityId)
  const { data: versions } = await admin.from('activity_schedule_versions').select('*').eq('activity_id', activityId)
  const dates = (completions || []).map((c: { completion_date: string }) => c.completion_date)
  const today = new Date().toISOString().slice(0, 10)
  return calculateStreaks({ activity, completionDates: dates, today, versions: versions || [] })
}
