import { getUserIdFromEvent, requireSupabaseAdmin, apiError } from '../../../utils/supabase'

export default defineEventHandler(async (event) => {
  const admin = requireSupabaseAdmin()
  const userId = await getUserIdFromEvent(event)
  if (!userId) apiError('UNAUTHORIZED', 'Authentication required.', 401)
  const id = getRouterParam(event, 'id')
  if (!id) apiError('NOT_FOUND', 'Activity not found.', 404)
  const query = getQuery(event)
  if (query.confirm !== 'true' && query.confirm !== 'yes') {
    apiError('CONFIRMATION_REQUIRED', 'Permanent deletion requires ?confirm=true. Consider archiving instead to keep history.', 422)
  }
  const { data: existing } = await admin.from('activities').select('id').eq('id', id).eq('user_id', userId!).single()
  if (!existing) apiError('NOT_FOUND', 'The requested activity could not be found.', 404)
  const { error } = await admin.from('activities').delete().eq('id', id).eq('user_id', userId!)
  if (error) apiError('DB_ERROR', error.message, 500)
  return { deleted: true, id }
})
