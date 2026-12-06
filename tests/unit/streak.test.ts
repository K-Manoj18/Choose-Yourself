import { describe, it, expect } from 'vitest'
import { calculateCurrentStreak, calculateLongestStreak, calculateStreaks } from '../../utils/streak'

const daily = { schedule_type: 'daily' as const, start_date: '2026-10-01', end_date: null, scheduled_days: null }
const mwf = { schedule_type: 'selected_days' as const, start_date: '2026-10-01', end_date: null, scheduled_days: [1, 3, 5] }
const friday = { schedule_type: 'selected_days' as const, start_date: '2026-10-01', end_date: null, scheduled_days: [5] }
const once = { schedule_type: 'once' as const, start_date: '2026-10-16', end_date: null, scheduled_days: null }

describe('streak engine (PRD §5 / TRD §5.3)', () => {
  it('three consecutive daily completions → streak 3', () => {
    expect(calculateCurrentStreak({ activity: daily, completionDates: ['2026-10-14', '2026-10-15', '2026-10-16'], today: '2026-10-16' })).toBe(3)
  })
  it('missed required daily occurrence breaks streak', () => {
    // completed 13,14, missed 15, completed 16 → current streak 1
    expect(calculateCurrentStreak({ activity: daily, completionDates: ['2026-10-13', '2026-10-14', '2026-10-16'], today: '2026-10-16' })).toBe(1)
    expect(calculateLongestStreak({ activity: daily, completionDates: ['2026-10-13', '2026-10-14', '2026-10-16'], today: '2026-10-16' })).toBe(2)
  })
  it('incomplete current day does not prematurely break streak', () => {
    // streak of 2 through yesterday, today pending
    expect(calculateCurrentStreak({ activity: daily, completionDates: ['2026-10-14', '2026-10-15'], today: '2026-10-16' })).toBe(2)
  })
  it('unscheduled weekday does not break selected-day streak', () => {
    // M/W/F activity: Mon 10-12 + Wed 10-14 completed, today Thu 10-15 pending → streak 2
    expect(calculateCurrentStreak({ activity: mwf, completionDates: ['2026-10-12', '2026-10-14'], today: '2026-10-15' })).toBe(2)
  })
  it('missing scheduled Friday breaks Friday-only streak', () => {
    // Fridays 10-03, 10-10 completed; missed 10-17 (today elapsed scenario: today=10-18)
    expect(calculateCurrentStreak({ activity: friday, completionDates: ['2026-10-03', '2026-10-10'], today: '2026-10-18' })).toBe(0)
  })
  it('duplicate same-date completions count once', () => {
    const r = calculateStreaks({ activity: daily, completionDates: ['2026-10-16', '2026-10-16', '2026-10-16'], today: '2026-10-16' })
    expect(r.current_streak).toBe(1)
    expect(r.total_completions).toBe(1)
  })
  it('one-time activity has no recurring streak (1 if done, else 0)', () => {
    expect(calculateCurrentStreak({ activity: once, completionDates: ['2026-10-16'], today: '2026-10-16' })).toBe(1)
    expect(calculateCurrentStreak({ activity: once, completionDates: [], today: '2026-10-16' })).toBe(0)
  })
  it('historical correction recalculates (undo breaks streak)', () => {
    const before = calculateCurrentStreak({ activity: daily, completionDates: ['2026-10-14', '2026-10-15', '2026-10-16'], today: '2026-10-16' })
    const after = calculateCurrentStreak({ activity: daily, completionDates: ['2026-10-14', '2026-10-16'], today: '2026-10-16' })
    expect(before).toBe(3)
    expect(after).toBe(1)
  })
  it('independent streaks: other activity unaffected (engine is per-activity)', () => {
    const a = calculateCurrentStreak({ activity: daily, completionDates: ['2026-10-16'], today: '2026-10-16' })
    const b = calculateCurrentStreak({ activity: daily, completionDates: [], today: '2026-10-16' })
    expect(a).toBe(1)
    expect(b).toBe(0)
  })
})
