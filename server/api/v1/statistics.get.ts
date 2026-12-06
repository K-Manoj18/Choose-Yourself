import { getUserIdFromEvent, requireSupabaseAdmin, apiError } from '../../utils/supabase'
import { todayInTimezone } from '../../../utils/dates'
import { calculateStreaks } from '../../../utils/streak'
import { buildAchievements, playerProgress, type PlayerActivityStat } from '../../../utils/progression'
import type { Activity } from '../../../utils/types'

export default defineEventHandler(async (event) => {
  const admin = requireSupabaseAdmin()
  const userId = await getUserIdFromEvent(event)
  if (!userId) apiError('UNAUTHORIZED', 'Authentication required.', 401)
  const query = getQuery(event)
  const tz = typeof query.timezone === 'string' && query.timezone ? query.timezone : 'UTC'
  const today = todayInTimezone(tz)

  // Player progression includes archived quests so history is never lost when a quest is archived.
  const { data: allActivities } = await admin
    .from('activities')
    .select('*')
    .eq('user_id', userId!)
    .is('deleted_at', null)

  const allStats: PlayerActivityStat[] = []
  const perActivity: Array<Record<string, unknown>> = []
  const activityMap = new Map<string, Activity>()
  let totalCompletions = 0

  for (const a of (allActivities || []) as Activity[]) {
    activityMap.set(a.id, a)
    const { data: completions } = await admin
      .from('activity_completions')
      .select('completion_date')
      .eq('activity_id', a.id)
    const dates = (completions || []).map((c: { completion_date: string }) => c.completion_date)
    const { data: versions } = await admin
      .from('activity_schedule_versions')
      .select('*')
      .eq('activity_id', a.id)
    const stats = calculateStreaks({ activity: a, completionDates: dates, today, versions: versions || [] })
    totalCompletions += stats.total_completions
    allStats.push(stats)

    if (!a.archived_at) {
      perActivity.push({ id: a.id, name: a.name, icon: a.icon, color: a.color, ...stats })
    }
  }

  const player = playerProgress(allStats)
  const achievements = buildAchievements(allStats)

  const ids = [...activityMap.keys()]
  let recent: Array<Record<string, unknown>> = []
  if (ids.length > 0) {
    const { data: recentRows } = await admin
      .from('activity_completions')
      .select('id, activity_id, completion_date, completed_at')
      .in('activity_id', ids)
      .order('completed_at', { ascending: false })
      .limit(8)

    recent = (recentRows || []).map((c: { id: string; activity_id: string; completion_date: string; completed_at: string }) => {
      const a = activityMap.get(c.activity_id)
      return {
        id: c.id,
        activity_id: c.activity_id,
        name: a?.name || 'Quest',
        icon: a?.icon || null,
        completion_date: c.completion_date,
        completed_at: c.completed_at
      }
    })
  }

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
