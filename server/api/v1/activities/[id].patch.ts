import { validateActivityInput } from '../../../../utils/validation'
import { getUserIdFromEvent, requireSupabaseAdmin, apiError } from '../../../utils/supabase'

export default defineEventHandler(async (event) => {
  const admin = requireSupabaseAdmin()
  const userId = await getUserIdFromEvent(event)
  if (!userId) apiError('UNAUTHORIZED', 'Authentication required.', 401)
  const id = getRouterParam(event, 'id')
  if (!id) apiError('NOT_FOUND', 'Activity not found.', 404)

  const { data: existing } = await admin.from('activities').select('*').eq('id', id).eq('user_id', userId!).is('deleted_at', null).single()
  if (!existing) apiError('NOT_FOUND', 'The requested activity could not be found.', 404)

  const body = await readBody(event)
  const parsed = validateActivityInput({
    name: body?.name ?? existing.name,
    description: body?.description !== undefined ? body.description : existing.description,
    category: body?.category !== undefined ? body.category : existing.category,
    icon: body?.icon !== undefined ? body.icon : existing.icon,
    color: body?.color !== undefined ? body.color : existing.color,
    schedule_type: body?.schedule_type ?? existing.schedule_type,
    scheduled_days: body?.scheduled_days !== undefined ? body.scheduled_days : existing.scheduled_days,
    target_type: body?.target_type ?? existing.target_type,
    target_value: body?.target_value !== undefined ? body.target_value : existing.target_value,
    target_unit: body?.target_unit !== undefined ? body.target_unit : existing.target_unit,
    start_date: body?.start_date ?? existing.start_date,
    end_date: body?.end_date !== undefined ? body.end_date : existing.end_date
  })
  if (!parsed.ok)
    throw createError({ statusCode: 422, data: { error: { code: 'VALIDATION_ERROR', message: 'Invalid activity.', details: parsed.errors } } })
  const v = parsed.value

  const scheduleChanged =
    v.schedule_type !== existing.schedule_type ||
    JSON.stringify(v.scheduled_days || null) !== JSON.stringify(existing.scheduled_days || null)

  const { data: updated, error } = await admin
    .from('activities')
    .update({
      name: v.name,
      description: v.description,
      category: v.category,
      icon: v.icon,
      color: v.color,
      schedule_type: v.schedule_type,
      scheduled_days: v.scheduled_days,
      target_type: v.target_type,
      target_value: v.target_value,
      target_unit: v.target_unit,
      start_date: v.start_date,
      end_date: v.end_date
    })
    .eq('id', id)
    .eq('user_id', userId!)
    .select()
    .single()
  if (error) apiError('DB_ERROR', error.message, 500)

  if (scheduleChanged) {
    // Close previous version and open a new one — never rewrite history.
    const today = new Date().toISOString().slice(0, 10)
    await admin.from('activity_schedule_versions').update({ valid_to: today }).eq('activity_id', id).is('valid_to', null)
    await admin.from('activity_schedule_versions').insert({
      activity_id: id,
      schedule_type: v.schedule_type,
      scheduled_days: v.scheduled_days,
      valid_from: today
    })
  }
  await admin.from('activity_events').insert({ activity_id: id, user_id: userId!, event_type: 'edited' })
  return { activity: updated }
})
