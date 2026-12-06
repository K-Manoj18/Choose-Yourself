import { validateActivityInput } from '../../../../utils/validation'
import { getUserIdFromEvent, requireSupabaseAdmin, apiError } from '../../../utils/supabase'

export default defineEventHandler(async (event) => {
  const admin = requireSupabaseAdmin()
  const userId = await getUserIdFromEvent(event)
  if (!userId) apiError('UNAUTHORIZED', 'Authentication required.', 401)
  const body = await readBody(event)
  const parsed = validateActivityInput({
    name: body?.name,
    description: body?.description,
    category: body?.category,
    icon: body?.icon,
    color: body?.color,
    schedule_type: body?.schedule_type,
    scheduled_days: body?.scheduled_days,
    target_type: body?.target_type,
    target_value: body?.target_value,
    target_unit: body?.target_unit,
    start_date: body?.start_date ?? body?.occurrence_date,
    end_date: body?.end_date,
    occurrence_date: body?.occurrence_date
  })
  if (!parsed.ok)
    throw createError({
      statusCode: 422,
      data: { error: { code: 'VALIDATION_ERROR', message: 'Invalid activity.', details: parsed.errors } }
    })
  const v = parsed.value
  const { data: activity, error } = await admin
    .from('activities')
    .insert({
      user_id: userId!,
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
    .select()
    .single()
  if (error || !activity) apiError('DB_ERROR', error?.message || 'Create failed.', 500)
  await admin.from('activity_schedule_versions').insert({
    activity_id: activity.id,
    schedule_type: v.schedule_type,
    scheduled_days: v.scheduled_days,
    valid_from: v.start_date
  })
  await admin.from('activity_events').insert({
    activity_id: activity.id,
    user_id: userId!,
    event_type: 'created',
    event_date: v.start_date
  })
  return { activity }
})
