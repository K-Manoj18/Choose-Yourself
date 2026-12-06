import { describe, it, expect } from 'vitest'
import { isScheduledOn, getScheduledOccurrences, completionRate, formatSchedule } from '../../utils/scheduling'

describe('scheduling', () => {
  it('daily is scheduled every day after start', () => {
    expect(isScheduledOn({ schedule_type: 'daily', start_date: '2026-10-01', end_date: null }, '2026-10-16')).toBe(true)
    expect(isScheduledOn({ schedule_type: 'daily', start_date: '2026-10-20', end_date: null }, '2026-10-16')).toBe(false)
  })
  it('selected days only on chosen weekdays (2026-10-16 is a Friday)', () => {
    const a = { schedule_type: 'selected_days' as const, start_date: '2026-10-01', end_date: null, scheduled_days: [5] }
    expect(isScheduledOn(a, '2026-10-16')).toBe(true)
    expect(isScheduledOn(a, '2026-10-15')).toBe(false)
  })
  it('once only on start date', () => {
    const a = { schedule_type: 'once' as const, start_date: '2026-10-16', end_date: null }
    expect(isScheduledOn(a, '2026-10-16')).toBe(true)
    expect(isScheduledOn(a, '2026-10-17')).toBe(false)
  })
  it('occurrences list respects schedule', () => {
    const a = { schedule_type: 'selected_days' as const, start_date: '2026-10-12', end_date: null, scheduled_days: [1, 3, 5] }
    expect(getScheduledOccurrences(a, '2026-10-12', '2026-10-18')).toEqual(['2026-10-12', '2026-10-14', '2026-10-16'])
  })
  it('completion rate uses scheduled denominator', () => {
    expect(completionRate(4, 2)).toBe(50)
    expect(completionRate(0, 0)).toBe(0)
  })
  it('formats schedules for display', () => {
    expect(formatSchedule('daily')).toBe('Daily')
    expect(formatSchedule('once')).toBe('One-time')
    expect(formatSchedule('selected_days', [1, 2, 3, 4, 5])).toBe('Weekdays')
    expect(formatSchedule('selected_days', [6, 7])).toBe('Weekends')
    expect(formatSchedule('selected_days', [1, 3, 5])).toBe('Mon · Wed · Fri')
    expect(formatSchedule('selected_days', [])).toBe('Selected days')
  })
})
