import { describe, it, expect } from 'vitest'
import { isValidDateString, addDays, diffDays, isoWeekday, todayInTimezone, isValidTimezone } from '../../utils/dates'

describe('dates', () => {
  it('validates YYYY-MM-DD', () => {
    expect(isValidDateString('2026-10-16')).toBe(true)
    expect(isValidDateString('16-10-2026')).toBe(false)
    expect(isValidDateString('2026-13-01')).toBe(false)
  })
  it('adds/diffs days across month boundary', () => {
    expect(addDays('2026-10-31', 1)).toBe('2026-11-01')
    expect(diffDays('2026-10-14', '2026-10-16')).toBe(2)
  })
  it('2026-10-16 is a Friday (ISO 5)', () => {
    expect(isoWeekday('2026-10-16')).toBe(5)
  })
  it('timezone handling falls back safely', () => {
    expect(isValidTimezone('Asia/Kolkata')).toBe(true)
    expect(isValidTimezone('Not/AZone')).toBe(false)
    expect(todayInTimezone('Not/AZone')).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})
