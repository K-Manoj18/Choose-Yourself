import { getUserIdFromEvent, requireSupabaseAdmin, apiError } from '../../../../../utils/supabase'
import { isValidDateString } from '../../../../../../utils/dates'

export default defineEventHandler(async (event) => {
  const admin = requireSupabaseAdmin()
  const userId = await getUserIdFromEvent(event)
  if (!userId) apiError('UNAUTHORIZED', 'Authentication required.', 401)
  const id = getRouterParam(event, 'id')
  const date = getRouterParam(event, 'date')
  if (!id || !date || !isValidDateString(date)) apiError('INVALID_DATE', 'Date must be YYYY-MM-DD.', 422)
  const activityId: string = id as string
  const day: string = date as string
  const { data: activity } = await admin.from('activities').select('id').eq('id', activityId).eq('user_id', userId!).single()
  if (!activity) apiError('NOT_FOUND', 'The requested activity could not be found.', 404)
  const { error } = await admin.from('activity_completions').delete().eq('activity_id', activityId).eq('completion_date', day)
  if (error) apiError('DB_ERROR', error.message, 500)
  await admin.from('activity_events').insert({ activity_id: activityId, user_id: userId!, event_type: 'undone', event_date: day })
  return { activity_id: activityId, completion_date: day, completed: false }
})
