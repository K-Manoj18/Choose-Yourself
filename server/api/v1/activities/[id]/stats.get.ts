import { getUserIdFromEvent, requireSupabaseAdmin, apiError } from '../../../../utils/supabase'
import { calculateStreaks } from '../../../../../utils/streak'

export default defineEventHandler(async (event) => {
  const admin = requireSupabaseAdmin()
  const userId = await getUserIdFromEvent(event)
  if (!userId) apiError('UNAUTHORIZED', 'Authentication required.', 401)
  const id = getRouterParam(event, 'id')
  if (!id) apiError('NOT_FOUND', 'Activity not found.', 404)
  const query = getQuery(event)
  const tz = typeof query.timezone === 'string' ? query.timezone : 'UTC'

  const { data: activity } = await admin.from('activities').select('*').eq('id', id).eq('user_id', userId!).single()
  if (!activity) apiError('NOT_FOUND', 'The requested activity could not be found.', 404)
  const { data: completions } = await admin.from('activity_completions').select('completion_date').eq('activity_id', id).order('completion_date')
  const { data: versions } = await admin.from('activity_schedule_versions').select('*').eq('activity_id', id).order('valid_from')
  const dates = (completions || []).map((c: { completion_date: string }) => c.completion_date)
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'UTC' })
  void tz
  const stats = calculateStreaks({ activity, completionDates: dates, today, versions: versions || [] })
  return { activity_id: id, ...stats, completion_dates: dates }
})
