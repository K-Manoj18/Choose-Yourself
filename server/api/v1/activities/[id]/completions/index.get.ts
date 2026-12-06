import { getUserIdFromEvent, requireSupabaseAdmin, apiError } from '../../../../../utils/supabase'

export default defineEventHandler(async (event) => {
  const admin = requireSupabaseAdmin()
  const userId = await getUserIdFromEvent(event)
  if (!userId) apiError('UNAUTHORIZED', 'Authentication required.', 401)
  const id = getRouterParam(event, 'id')
  if (!id) apiError('NOT_FOUND', 'Activity not found.', 404)
  const { data: activity } = await admin.from('activities').select('id').eq('id', id).eq('user_id', userId!).single()
  if (!activity) apiError('NOT_FOUND', 'The requested activity could not be found.', 404)
  const { data, error } = await admin.from('activity_completions').select('*').eq('activity_id', id).order('completion_date', { ascending: false }).limit(365)
  if (error) apiError('DB_ERROR', error.message, 500)
  return { completions: data }
})
