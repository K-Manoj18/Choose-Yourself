import { getUserIdFromEvent, requireSupabaseAdmin, apiError } from '../../../../utils/supabase'

export default defineEventHandler(async (event) => {
  const admin = requireSupabaseAdmin()
  const userId = await getUserIdFromEvent(event)
  if (!userId) apiError('UNAUTHORIZED', 'Authentication required.', 401)
  const id = getRouterParam(event, 'id')
  if (!id) apiError('NOT_FOUND', 'Activity not found.', 404)
  const { data, error } = await admin
    .from('activities')
    .update({ archived_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', userId!)
    .select()
    .single()
  if (error || !data) apiError('NOT_FOUND', 'The requested activity could not be found.', 404)
  await admin.from('activity_events').insert({ activity_id: id, user_id: userId!, event_type: 'archived' })
  return { activity: data }
})
