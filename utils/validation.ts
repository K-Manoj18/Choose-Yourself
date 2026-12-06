// Choose Yourself — input validation (client + server share these rules)
import type { ScheduleType, TargetType } from './types'
import { isValidDateString, isValidTimezone } from './dates'

export const LIMITS = {
  nameMin: 1,
  nameMax: 120,
  descriptionMax: 2000,
  categoryMax: 80,
  iconMax: 64,
  colorMax: 32,
  unitMax: 32,
  notesMax: 2000
} as const

const COLOR_RE = /^(#[0-9a-fA-F]{3,8}|[a-z]+(-[a-z0-9]+)*)$/

export interface ActivityInput {
  name: unknown
  description?: unknown
  category?: unknown
  icon?: unknown
  color?: unknown
  schedule_type: unknown
  scheduled_days?: unknown
  target_type?: unknown
  target_value?: unknown
  target_unit?: unknown
  start_date: unknown
  end_date?: unknown
  occurrence_date?: unknown
}

export function validateActivityInput(input: ActivityInput): { ok: true; value: ValidatedActivity } | { ok: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {}

  // name: required, free-form, no catalog restriction (PRD AC-01)
  const name = typeof input.name === 'string' ? input.name.trim() : ''
  if (!name) errors.name = 'Activity name is required.'
  else if (name.length > LIMITS.nameMax) errors.name = `Name must be ${LIMITS.nameMax} characters or fewer.`

  const description = input.description == null || input.description === '' ? null : String(input.description)
  if (description && description.length > LIMITS.descriptionMax) errors.description = 'Description is too long.'

  const categoryRaw = input.category == null || input.category === '' ? null : String(input.category).trim()
  const category = categoryRaw === '' ? null : categoryRaw
  if (category && category.length > LIMITS.categoryMax) errors.category = 'Category is too long.'

  const icon = input.icon == null || input.icon === '' ? null : String(input.icon).slice(0, LIMITS.iconMax)
  const color = input.color == null || input.color === '' ? null : String(input.color).trim().slice(0, LIMITS.colorMax)
  if (color && !COLOR_RE.test(color)) errors.color = 'Color must be a valid color name or hex value.'

  const schedule_type = input.schedule_type as ScheduleType
  if (!['daily', 'selected_days', 'once'].includes(schedule_type)) {
    errors.schedule_type = 'Schedule must be daily, selected_days, or once.'
  }

  let scheduled_days: number[] | null = null
  if (schedule_type === 'selected_days') {
    const raw = input.scheduled_days
    if (!Array.isArray(raw) || raw.length === 0) {
      errors.scheduled_days = 'Choose at least one weekday.'
    } else {
      const days = [...new Set(raw.map(Number))].filter((n) => Number.isInteger(n) && n >= 1 && n <= 7).sort()
      if (days.length === 0) errors.scheduled_days = 'Weekdays must be numbers 1 (Mon) through 7 (Sun).'
      else scheduled_days = days
    }
  }

  const target_type = (input.target_type ?? 'none') as TargetType
  if (!['none', 'duration', 'quantity'].includes(target_type)) errors.target_type = 'Invalid target type.'

  let target_value: number | null = null
  if (input.target_value != null && input.target_value !== '') {
    const v = Number(input.target_value)
    if (!Number.isFinite(v) || v <= 0) errors.target_value = 'Target value must be a positive number.'
    else target_value = v
  }

  const target_unit = input.target_unit == null || input.target_unit === '' ? null : String(input.target_unit).trim().slice(0, LIMITS.unitMax)

  const start_date = typeof input.start_date === 'string' ? input.start_date : ''
  const occurrence_date = typeof input.occurrence_date === 'string' && input.occurrence_date ? input.occurrence_date : null
  const effectiveStart = schedule_type === 'once' ? occurrence_date || start_date : start_date
  if (!isValidDateString(effectiveStart)) errors.start_date = 'Start date must be YYYY-MM-DD.'

  let end_date: string | null = null
  if (input.end_date != null && input.end_date !== '') {
    if (typeof input.end_date !== 'string' || !isValidDateString(input.end_date)) errors.end_date = 'End date must be YYYY-MM-DD.'
    else end_date = input.end_date
  }
  if (end_date && effectiveStart && isValidDateString(effectiveStart) && end_date < effectiveStart) {
    errors.end_date = 'End date cannot be before start date.'
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors }

  return {
    ok: true,
    value: {
      name,
      description,
      category,
      icon,
      color,
      schedule_type,
      scheduled_days,
      target_type,
      target_value,
      target_unit,
      start_date: effectiveStart,
      end_date
    }
  }
}

export interface ValidatedActivity {
  name: string
  description: string | null
  category: string | null
  icon: string | null
  color: string | null
  schedule_type: ScheduleType
  scheduled_days: number[] | null
  target_type: TargetType
  target_value: number | null
  target_unit: string | null
  start_date: string
  end_date: string | null
}

export function validateCompletionDate(date: unknown): date is string {
  return typeof date === 'string' && isValidDateString(date)
}

export function validateTimezone(tz: unknown): boolean {
  return typeof tz === 'string' && isValidTimezone(tz)
}
