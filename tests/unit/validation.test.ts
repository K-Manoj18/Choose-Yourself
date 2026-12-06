import { describe, it, expect } from 'vitest'
import { validateActivityInput } from '../../utils/validation'

describe('activity validation (AC-01 unrestricted names)', () => {
  it('accepts any custom names without catalog restriction', () => {
    for (const name of ['Exercise', 'Watch movies', 'Play games', 'Water plants 🪴', 'qqq random 123']) {
      const r = validateActivityInput({ name, schedule_type: 'daily', start_date: '2026-10-16' })
      expect(r.ok).toBe(true)
    }
  })
  it('rejects empty name', () => {
    const r = validateActivityInput({ name: '   ', schedule_type: 'daily', start_date: '2026-10-16' })
    expect(r.ok).toBe(false)
  })
  it('requires weekdays for selected_days', () => {
    const r = validateActivityInput({ name: 'Chess', schedule_type: 'selected_days', scheduled_days: [], start_date: '2026-10-16' })
    expect(r.ok).toBe(false)
  })
  it('accepts flexible targets (none or values with custom units)', () => {
    const a = validateActivityInput({ name: 'Read', schedule_type: 'daily', start_date: '2026-10-16', target_type: 'none' })
    const b = validateActivityInput({ name: 'Read', schedule_type: 'daily', start_date: '2026-10-16', target_type: 'quantity', target_value: 10, target_unit: 'pages' })
    expect(a.ok).toBe(true)
    expect(b.ok).toBe(true)
  })
  it('rejects non-positive target values', () => {
    const r = validateActivityInput({ name: 'Run', schedule_type: 'daily', start_date: '2026-10-16', target_type: 'duration', target_value: -5 })
    expect(r.ok).toBe(false)
  })
})
