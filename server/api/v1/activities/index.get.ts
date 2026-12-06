import { getUserIdFromEvent, requireSupabaseAdmin, apiError } from '../../../utils/supabase'

export default defineEventHandler(async (event) => {
  const admin = requireSupabaseAdmin()
  const userId = await getUserIdFromEvent(event)
  if (!userId) apiError('UNAUTHORIZED', 'Authentication required.', 401)
  const query = getQuery(event)
  const includeArchived = query.archived === 'true' || query.include === 'archived'
  let q = admin.from('activities').select('*').eq('user_id', userId!).is('deleted_at', null).order('created_at', { ascending: false })
  if (!includeArchived) q = q.is('archived_at', null)
  const { data, error } = await q
  if (error) apiError('DB_ERROR', error.message, 500)
  return { activities: data }
})
