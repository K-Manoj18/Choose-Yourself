// Choose Yourself — shared domain types (mirrors PRD §7.2 / TRD §3)
export type ScheduleType = 'daily' | 'selected_days' | 'once'
export type TargetType = 'none' | 'duration' | 'quantity'

export interface Profile {
  id: string
  timezone: string
  theme: 'light' | 'dark' | 'system'
  created_at: string
  updated_at: string
}

export interface Activity {
  id: string
  user_id: string
  name: string
  description: string | null
  category: string | null
  icon: string | null
  color: string | null
  schedule_type: ScheduleType
  scheduled_days?: number[] | null // ISO weekdays 1=Mon..7=Sun, for selected_days
  target_type: TargetType
  target_value: number | null
  target_unit: string | null
  start_date: string // YYYY-MM-DD
  end_date: string | null
  occurrence_date?: string | null // for once activities (alias of start_date)
  archived_at: string | null
  created_at: string
  updated_at: string
}

export interface ScheduleVersion {
  id: string
  activity_id: string
  schedule_type: ScheduleType
  scheduled_days: number[] | null
  valid_from: string // YYYY-MM-DD
  valid_to: string | null
  created_at: string
}

export interface ActivityCompletion {
  id: string
  activity_id: string
  completion_date: string // YYYY-MM-DD
  completed_at: string // ISO
  actual_value: number | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface ActivityStats {
  activity_id: string
  current_streak: number
  longest_streak: number
  total_completions: number
  completion_dates: string[]
  last_completed_date: string | null
}

export interface DashboardActivity extends Activity {
  completed: boolean
  current_streak: number
  is_scheduled: boolean
  is_missed: boolean
  is_pending: boolean
}

export interface DashboardSummary {
  scheduled: number
  completed: number
  pending: number
  missed: number
  completion_rate: number
}

export interface CalendarDay {
  date: string
  scheduled: number
  completed: number
  pending: number
  missed: number
  status: 'complete' | 'partial' | 'missed' | 'pending' | 'empty'
}

export interface ApiError {
  error: {
    code: string
    message: string
  }
}

export interface RecentCompletion {
  id: string
  activity_id: string
  name: string
  icon: string | null
  completion_date: string
  completed_at: string
}

export const MILESTONES = [7, 30, 100] as const
