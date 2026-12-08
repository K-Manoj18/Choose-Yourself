import { describe, it, expect } from 'vitest'
import { groupByActivityId, isScheduledWithVersions } from '../../server/utils/activityQueries'

describe('server activity query helpers', () => {
  it('groups rows by activity_id safely', () => {
    const map = groupByActivityId([
      { activity_id: 'a1', value: 1 },
      { activity_id: 'a2', value: 2 },
      { activity_id: 'a1', value: 3 }
    ])
    expect(map.get('a1')?.map((r) => r.value)).toEqual([1, 3])
    expect(map.get('a2')?.map((r) => r.value)).toEqual([2])
    expect(map.get('missing')).toBeUndefined()
  })

  it('evaluates date eligibility using schedule versions', () => {
    const base = {
      schedule_type: 'daily' as const,
      start_date: '2026-10-01',
      end_date: null,
      scheduled_days: null
    }
    const versions = [
      { schedule_type: 'daily' as const, scheduled_days: null, valid_from: '2026-10-01', valid_to: '2026-10-10' },
      { schedule_type: 'selected_days' as const, scheduled_days: [1], valid_from: '2026-10-11', valid_to: null } // Mondays only
    ]
    // 2026-10-08 is Thursday (daily window)
    expect(isScheduledWithVersions(base, '2026-10-08', versions)).toBe(true)
    // 2026-10-12 is Monday (selected_days [1])
    expect(isScheduledWithVersions(base, '2026-10-12', versions)).toBe(true)
    // 2026-10-13 is Tuesday (not scheduled)
    expect(isScheduledWithVersions(base, '2026-10-13', versions)).toBe(false)
  })
})
