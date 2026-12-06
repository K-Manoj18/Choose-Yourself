// Pure validation for the public Supabase configuration.
// These helpers never receive or expose the server-side secret key.
export function isValidSupabaseUrl(value: unknown): boolean {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const url = new URL(value.trim())
    const localHost = ['localhost', '127.0.0.1', '::1'].includes(url.hostname)
    return (url.protocol === 'https:' || (url.protocol === 'http:' && localHost)) && Boolean(url.hostname)
  } catch {
    return false
  }
}

function jwtRole(token: string): string | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
    const payload = JSON.parse(atob(padded)) as { role?: unknown }
    return typeof payload.role === 'string' ? payload.role : null
  } catch {
    return null
  }
}

/** Publishable keys and legacy anon JWTs are safe for the browser. Secret keys are not. */
export function isPublicSupabaseKey(value: unknown): boolean {
  if (typeof value !== 'string') return false
  const key = value.trim()
  if (!key) return false
  if (key.startsWith('sb_publishable_')) return true
  if (key.startsWith('sb_secret_')) return false
  return jwtRole(key) === 'anon'
}
