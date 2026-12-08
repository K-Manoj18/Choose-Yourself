import { isScheduledOn } from '../../utils/scheduling'
import type { Activity, ScheduleType } from '../../utils/types'

export interface VersionLike {
  activity_id: string
  schedule_type: ScheduleType
  scheduled_days: number[] | null
  valid_from: string
  valid_to: string | null
}

/** Groups rows by `activity_id` into a lookup map for batch Supabase reads. */
export function groupByActivityId<T extends { activity_id: string }>(rows: T[] | null | undefined): Map<string, T[]> {
  const map = new Map<string, T[]>()
  for (const row of rows || []) {
    const bucket = map.get(row.activity_id)
    if (bucket) bucket.push(row)
    else map.set(row.activity_id, [row])
  }
  return map
}

/** Evaluates whether an activity is scheduled on `date` using pre-fetched schedule versions. */
export function isScheduledWithVersions(
  activity: Pick<Activity, 'schedule_type' | 'start_date' | 'end_date' | 'scheduled_days'>,
  date: string,
  versions: Array<Pick<VersionLike, 'schedule_type' | 'scheduled_days' | 'valid_from' | 'valid_to'>>
): boolean {
  if (!versions || versions.length === 0) return isScheduledOn(activity, date, null)
  let override: { schedule_type: ScheduleType; scheduled_days: number[] | null } | null = null
  const sorted = [...versions].sort((x, y) => (x.valid_from < y.valid_from ? -1 : 1))
  for (const v of sorted) {
    if (v.valid_from <= date && (!v.valid_to || date <= v.valid_to)) {
      return isScheduledOn(activity, date, { schedule_type: v.schedule_type, scheduled_days: v.scheduled_days })
    }
    if (v.valid_from <= date) {
      override = { schedule_type: v.schedule_type, scheduled_days: v.scheduled_days }
    }
  }
  return isScheduledOn(activity, date, override)
}
