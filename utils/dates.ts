// Choose Yourself — date helpers (timezone-aware, IANA identifiers)
export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function isValidDateString(s: string): boolean {
  if (!DATE_RE.test(s)) return false
  const d = new Date(s + 'T00:00:00Z')
  return !Number.isNaN(d.getTime()) && toDateString(d) === s
}

export function toDateString(d: Date): string {
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseDate(s: string): Date {
  return new Date(s + 'T00:00:00Z')
}

export function addDays(dateStr: string, n: number): string {
  const d = parseDate(dateStr)
  d.setUTCDate(d.getUTCDate() + n)
  return toDateString(d)
}

export function diffDays(a: string, b: string): number {
  return Math.round((parseDate(b).getTime() - parseDate(a).getTime()) / 86400000)
}

/** Local YYYY-MM-DD in a given IANA timezone. Falls back to UTC on invalid tz. */
export function todayInTimezone(tz: string, now = new Date()): string {
  try {
    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    })
    return fmt.format(now)
  } catch {
    return toDateString(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())))
  }
}

export function isValidTimezone(tz: string): boolean {
  try {
    Intl.DateTimeFormat('en-US', { timeZone: tz })
    return true
  } catch {
    return false
  }
}

/** ISO weekday 1=Mon..7=Sun for a YYYY-MM-DD date */
export function isoWeekday(dateStr: string): number {
  const d = parseDate(dateStr)
  const js = d.getUTCDay() // 0=Sun
  return js === 0 ? 7 : js
}

export function weekdayName(dateStr: string, tz = 'UTC'): string {
  try {
    return new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: tz }).format(
      new Date(dateStr + 'T12:00:00Z')
    )
  } catch {
    return ''
  }
}

export function formatDisplayDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00Z')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}
