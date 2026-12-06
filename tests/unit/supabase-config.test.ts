import { describe, expect, it } from 'vitest'
import { isPublicSupabaseKey, isValidSupabaseUrl } from '../../utils/supabase-config'

function jwt(payload: Record<string, unknown>) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${header}.${body}.signature`
}

describe('Supabase public configuration validation', () => {
  it('accepts a normal Supabase project URL', () => {
    expect(isValidSupabaseUrl('https://example.supabase.co')).toBe(true)
    expect(isValidSupabaseUrl('https://example.supabase.co/')).toBe(true)
  })

  it('accepts local Supabase URLs over http', () => {
    expect(isValidSupabaseUrl('http://localhost:54321')).toBe(true)
    expect(isValidSupabaseUrl('http://127.0.0.1:54321')).toBe(true)
  })

  it('rejects malformed, relative, or insecure remote URLs', () => {
    expect(isValidSupabaseUrl('example.supabase.co')).toBe(false)
    expect(isValidSupabaseUrl('/relative')).toBe(false)
    expect(isValidSupabaseUrl('http://example.supabase.co')).toBe(false)
    expect(isValidSupabaseUrl('')).toBe(false)
    expect(isValidSupabaseUrl(null)).toBe(false)
  })

  it('accepts publishable keys and legacy anon JWTs', () => {
    expect(isPublicSupabaseKey('sb_publishable_test')).toBe(true)
    expect(isPublicSupabaseKey(jwt({ role: 'anon' }))).toBe(true)
  })

  it('rejects secret keys and legacy service-role JWTs', () => {
    expect(isPublicSupabaseKey('sb_secret_test')).toBe(false)
    expect(isPublicSupabaseKey(jwt({ role: 'service_role' }))).toBe(false)
  })

  it('rejects empty and non-string keys', () => {
    expect(isPublicSupabaseKey('')).toBe(false)
    expect(isPublicSupabaseKey('not-a-key')).toBe(false)
    expect(isPublicSupabaseKey(undefined)).toBe(false)
  })
})
