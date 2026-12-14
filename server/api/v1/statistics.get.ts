import { getUserIdFromEvent, requireSupabaseAdmin, apiError } from '../../utils/supabase'
import { groupByActivityId } from '../../utils/activityQueries'
import { todayInTimezone } from '../../../utils/dates'
import { calculateStreaks } from '../../../utils/streak'
import { buildAchievements, playerProgress, type PlayerActivityStat } from '../../../utils/progression'
import type { Activity, ScheduleVersion } from '../../../utils/types'

interface CompletionSummaryRow {
  id: string
  activity_id: string
  completion_date: string
  completed_at: string
}

export default defineEventHandler(async (event) => {
  const admin = requireSupabaseAdmin()
  const userId = await getUserIdFromEvent(event)
  if (!userId) apiError('UNAUTHORIZED', 'Authentication required.', 401)
  const query = getQuery(event)
  const tz = typeof query.timezone === 'string' && query.timezone ? query.timezone : 'UTC'
  const today = todayInTimezone(tz)

  // Player progression includes archived activities so history is never lost when archived.
  const { data: allActivities, error } = await admin
    .from('activities')
    .select('*')
    .eq('user_id', userId!)
    .is('deleted_at', null)
  if (error) apiError('DB_ERROR', error.message, 500)

  const activities = (allActivities || []) as Activity[]
  const ids = activities.map((a) => a.id)

  let completionRows: CompletionSummaryRow[] = []
  let versionRows: ScheduleVersion[] = []
  if (ids.length > 0) {
    const [completionsRes, versionsRes] = await Promise.all([
      admin
        .from('activity_completions')
        .select('id, activity_id, completion_date, completed_at')
        .in('activity_id', ids)
        .order('completed_at', { ascending: false }),
      admin
        .from('activity_schedule_versions')
        .select('*')
        .in('activity_id', ids)
    ])
    if (completionsRes.error) apiError('DB_ERROR', completionsRes.error.message, 500)
    if (versionsRes.error) apiError('DB_ERROR', versionsRes.error.message, 500)
    completionRows = (completionsRes.data || []) as CompletionSummaryRow[]
    versionRows = (versionsRes.data || []) as ScheduleVersion[]
  }

  const completionsByActivity = groupByActivityId(completionRows)
  const versionsByActivity = groupByActivityId(versionRows)

  const allStats: PlayerActivityStat[] = []
  const perActivity: Array<Record<string, unknown>> = []
  const activityMap = new Map<string, Activity>()
  let totalCompletions = 0

  for (const a of activities) {
    activityMap.set(a.id, a)
    const dates = (completionsByActivity.get(a.id) || []).map((c) => c.completion_date)
    const versions = versionsByActivity.get(a.id) || []
    const stats = calculateStreaks({ activity: a, completionDates: dates, today, versions })
    totalCompletions += stats.total_completions
    allStats.push(stats)

    if (!a.archived_at) {
      perActivity.push({ id: a.id, name: a.name, icon: a.icon, color: a.color, ...stats })
    }
  }

  const player = playerProgress(allStats)
  const achievements = buildAchievements(allStats)

  const recent = completionRows.slice(0, 8).map((c) => {
    const a = activityMap.get(c.activity_id)
    return {
      id: c.id,
      activity_id: c.activity_id,
      name: a?.name || 'Activity',
      icon: a?.icon || null,
      completion_date: c.completion_date,
      completed_at: c.completed_at
    }
  })

  return {
    timezone: tz,
    date: today,
    totals: {
      activities: perActivity.length,
      completions: totalCompletions,
      archived: activityMap.size - perActivity.length
    },
    player,
    achievements,
    recent,
    activities: perActivity
  }
})
