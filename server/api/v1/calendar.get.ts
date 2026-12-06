import { getUserIdFromEvent, requireSupabaseAdmin, apiError } from '../../utils/supabase'
import { addDays, diffDays, isValidDateString } from '../../../utils/dates'
import { isScheduledOn } from '../../../utils/scheduling'

const MAX_RANGE = 93 // ~3 months

export default defineEventHandler(async (event) => {
  const admin = requireSupabaseAdmin()
  const userId = await getUserIdFromEvent(event)
  if (!userId) apiError('UNAUTHORIZED', 'Authentication required.', 401)
  const query = getQuery(event)
  const from = typeof query.from === 'string' ? query.from : null
  const to = typeof query.to === 'string' ? query.to : null
  if (!from || !to || !isValidDateString(from) || !isValidDateString(to)) apiError('INVALID_RANGE', 'from and to must be YYYY-MM-DD.', 422)
  if (to! < from!) apiError('INVALID_RANGE', 'to cannot be before from.', 422)
  if (diffDays(from!, to!) > MAX_RANGE) apiError('RANGE_TOO_LARGE', `Max range is ${MAX_RANGE} days.`, 422)

  const { data: activities } = await admin.from('activities').select('*').eq('user_id', userId!).is('deleted_at', null)
  const days: Array<Record<string, unknown>> = []
  const total = diffDays(from!, to!)
  for (let i = 0; i <= total; i++) {
    const date = addDays(from!, i)
    let scheduled = 0
    let completed = 0
    for (const a of activities || []) {
      if (a.archived_at && date >= (a.archived_at as string).slice(0, 10)) continue
      const { data: versions } = await admin.from('activity_schedule_versions').select('*').eq('activity_id', a.id)
      const eligible = versions && versions.length > 0 ? isScheduledWithVersions(a, date, versions) : isScheduledOn(a, date, null)
      if (!eligible) continue
      scheduled += 1
      const { data: done } = await admin.from('activity_completions').select('id').eq('activity_id', a.id).eq('completion_date', date).limit(1)
      if (done && done.length > 0) completed += 1
    }
    days.push({ date, scheduled, completed, pending: Math.max(scheduled - completed, 0), status: scheduled === 0 ? 'empty' : completed === scheduled ? 'complete' : completed > 0 ? 'partial' : 'pending' })
  }
  return { from, to, days }
})

function isScheduledWithVersions(
  a: { schedule_type: 'daily' | 'selected_days' | 'once'; start_date: string; end_date: string | null; scheduled_days?: number[] | null },
  date: string,
  versions: Array<{ schedule_type: 'daily' | 'selected_days' | 'once'; scheduled_days: number[] | null; valid_from: string; valid_to: string | null }>
): boolean {
  let override: { schedule_type: typeof a.schedule_type; scheduled_days: number[] | null } | null = null
  const sorted = [...versions].sort((x, y) => (x.valid_from < y.valid_from ? -1 : 1))
  for (const v of sorted) {
    if (v.valid_from <= date && (!v.valid_to || date <= v.valid_to)) return isScheduledOn(a, date, { schedule_type: v.schedule_type, scheduled_days: v.scheduled_days })
    if (v.valid_from <= date) override = { schedule_type: v.schedule_type, scheduled_days: v.scheduled_days }
  }
  return isScheduledOn(a, date, override)
}
