// Choose Yourself — scheduling: which dates are eligible occurrences?
// PRD §5 / TRD §5: only applicable scheduled occurrences affect streaks.
import type { Activity, ScheduleVersion } from './types'
import { addDays, diffDays, isoWeekday } from './dates'

export interface Occurrence {
  date: string
  scheduled: boolean
}

export function isScheduledOn(
  activity: Pick<Activity, 'schedule_type' | 'start_date' | 'end_date'> & { scheduled_days?: number[] | null },
  date: string,
  scheduleOverride?: Pick<ScheduleVersion, 'schedule_type' | 'scheduled_days'> | null
): boolean {
  if (date < activity.start_date) return false
  if (activity.end_date && date > activity.end_date) return false

  const st = scheduleOverride?.schedule_type ?? activity.schedule_type
  const days = scheduleOverride?.scheduled_days ?? activity.scheduled_days ?? null

  if (st === 'daily') return true
  if (st === 'once') return date === activity.start_date
  if (st === 'selected_days') {
    if (!days || days.length === 0) return false
    return days.includes(isoWeekday(date))
  }
  return false
}

/** Schedule version applicable to a date (most recent version with valid_from <= date). */
export function scheduleForDate(versions: ScheduleVersion[], date: string): ScheduleVersion | null {
  const sorted = [...versions].sort((a, b) => (a.valid_from < b.valid_from ? -1 : 1))
  let current: ScheduleVersion | null = null
  for (const v of sorted) {
    if (v.valid_from <= date && (!v.valid_to || date <= v.valid_to)) return v
    if (v.valid_from <= date) current = v
  }
  return current
}

export function getScheduledOccurrences(
  activity: Pick<Activity, 'schedule_type' | 'start_date' | 'end_date'> & { scheduled_days?: number[] | null },
  from: string,
  to: string,
  versions: ScheduleVersion[] = []
): string[] {
  const out: string[] = []
  if (to < from) return out
  const total = diffDays(from, to)
  // Guard against unbounded ranges (API limits date ranges separately)
  const capped = Math.min(total, 366 * 3)
  for (let i = 0; i <= capped; i++) {
    const d = addDays(from, i)
    const sv = versions.length > 0 ? scheduleForDate(versions, d) : null
    const override = sv ? { schedule_type: sv.schedule_type, scheduled_days: sv.scheduled_days } : null
    if (isScheduledOn(activity, d, override)) out.push(d)
  }
  return out
}

/** Denominators for completion rates must use eligible occurrences only. */
export function completionRate(scheduled: number, completed: number): number {
  if (scheduled <= 0) return 0
  return Math.round((completed / scheduled) * 100)
}

const WEEKDAY_NAMES = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** Human-readable schedule label used by quest cards and lists. */
export function formatSchedule(scheduleType: string, scheduledDays?: number[] | null): string {
  if (scheduleType === 'daily') return 'Daily'
  if (scheduleType === 'once') return 'One-time'

  const days = [...new Set((scheduledDays || []).filter((d) => d >= 1 && d <= 7))].sort((a, b) => a - b)
  if (days.length === 0) return 'Selected days'
  if (days.length === 5 && days.every((day, index) => day === index + 1)) return 'Weekdays'
  if (days.length === 2 && days[0] === 6 && days[1] === 7) return 'Weekends'
  return days.map((day) => WEEKDAY_NAMES[day]).join(' · ')
}
