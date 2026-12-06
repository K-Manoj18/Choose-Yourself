// Choose Yourself — streak engine (dedicated, testable business logic)
// Source of truth: completion history + applicable schedule (PRD §5, AGENTS rule 5).
// Never a manually-incremented counter.
import type { Activity, ScheduleVersion } from './types'
import { getScheduledOccurrences, scheduleForDate } from './scheduling'

export interface StreakResult {
  current_streak: number
  longest_streak: number
  total_completions: number
  last_completed_date: string | null
}

interface StreakInput {
  activity: Pick<Activity, 'schedule_type' | 'start_date' | 'end_date'> & { scheduled_days?: number[] | null }
  completionDates: string[] // YYYY-MM-DD, may contain duplicates/unsorted
  today: string // local YYYY-MM-DD in user's timezone
  versions?: ScheduleVersion[]
}

/**
 * Current streak: consecutive successful scheduled occurrences ending at (or before) today.
 * - Today pending (still in progress) does NOT break a streak.
 * - A missed elapsed occurrence breaks the streak (returns run since last miss).
 * - Unscheduled days never break a streak.
 * - Once activities: 1 if completed, else 0 (no recurring streak).
 */
export function calculateCurrentStreak({ activity, completionDates, today, versions = [] }: StreakInput): number {
  const done = new Set(completionDates)

  if (activity.schedule_type === 'once' && versions.length === 0) {
    return done.has(activity.start_date) ? 1 : 0
  }

  const occurrences = getScheduledOccurrences(activity, activity.start_date, today, versions)
  if (occurrences.length === 0) return 0

  let streak = 0
  for (let i = occurrences.length - 1; i >= 0; i--) {
    const date = occurrences[i]
    if (done.has(date)) {
      streak += 1
      continue
    }
    if (date === today) {
      // Today still in progress — skip, keep streak from prior occurrences.
      continue
    }
    // Elapsed scheduled occurrence missed → streak ends.
    break
  }
  return streak
}

export function calculateLongestStreak({ activity, completionDates, today, versions = [] }: StreakInput): number {
  const done = new Set(completionDates)
  // Longest considers full history up to today (future occurrences excluded).
  const end = today
  const occurrences = getScheduledOccurrences(activity, activity.start_date, end, versions)
  let best = 0
  let run = 0
  for (const date of occurrences) {
    if (date > today) break
    if (done.has(date)) {
      run += 1
      if (run > best) best = run
    } else if (date === today) {
      // Today pending doesn't reset longest-run tracking.
      continue
    } else {
      run = 0
    }
  }
  return best
}

export function calculateStreaks(input: StreakInput): StreakResult {
  const unique = [...new Set(input.completionDates)].sort()
  const current_streak = calculateCurrentStreak(input)
  const longest_streak = calculateLongestStreak(input)
  return {
    current_streak,
    longest_streak,
    total_completions: unique.length,
    last_completed_date: unique.length > 0 ? unique[unique.length - 1] : null
  }
}

/** Classify a date for dashboard/calendar display. */
export function classifyDate(
  activity: Pick<Activity, 'schedule_type' | 'start_date' | 'end_date'> & { scheduled_days?: number[] | null },
  date: string,
  completed: boolean,
  today: string,
  versions: ScheduleVersion[] = []
): 'completed' | 'pending' | 'missed' | 'unscheduled' {
  const sv = versions.length > 0 ? scheduleForDate(versions, date) : null
  const override = sv ? { schedule_type: sv.schedule_type, scheduled_days: sv.scheduled_days } : null
  const scheduled = isScheduledOnVersion(activity, date, override)
  if (!scheduled) return 'unscheduled'
  if (completed) return 'completed'
  if (date === today) return 'pending'
  if (date > today) return 'pending'
  return 'missed'
}

function isScheduledOnVersion(
  activity: Pick<Activity, 'schedule_type' | 'start_date' | 'end_date'> & { scheduled_days?: number[] | null },
  date: string,
  override: { schedule_type: Activity['schedule_type']; scheduled_days: number[] | null } | null
): boolean {
  if (date < activity.start_date) return false
  if (activity.end_date && date > activity.end_date) return false
  const st = override?.schedule_type ?? activity.schedule_type
  const days = override?.scheduled_days ?? activity.scheduled_days ?? null
  if (st === 'daily') return true
  if (st === 'once') return date === activity.start_date
  if (st === 'selected_days') {
    if (!days || days.length === 0) return false
    const d = new Date(date + 'T00:00:00Z')
    const js = d.getUTCDay()
    const iso = js === 0 ? 7 : js
    return days.includes(iso)
  }
  return false
}
