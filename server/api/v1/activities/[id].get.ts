import { getUserIdFromEvent, requireSupabaseAdmin, apiError } from '../../../utils/supabase'

export default defineEventHandler(async (event) => {
  const admin = requireSupabaseAdmin()
  const userId = await getUserIdFromEvent(event)
  if (!userId) apiError('UNAUTHORIZED', 'Authentication required.', 401)
  const id = getRouterParam(event, 'id')
  if (!id) apiError('NOT_FOUND', 'Activity not found.', 404)
  const { data, error } = await admin.from('activities').select('*').eq('id', id).eq('user_id', userId!).is('deleted_at', null).single()
  if (error || !data) apiError('NOT_FOUND', 'The requested activity could not be found.', 404)
  const { data: versions } = await admin.from('activity_schedule_versions').select('*').eq('activity_id', id).order('valid_from')
  const { data: completions } = await admin.from('activity_completions').select('*').eq('activity_id', id).order('completion_date')
  return { activity: data, schedule_versions: versions || [], completions: completions || [] }
})
