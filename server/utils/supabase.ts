// Server-side Supabase helpers. Service-role key never leaves the server.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { isPublicSupabaseKey, isValidSupabaseUrl } from '../../utils/supabase-config'

export function getSupabaseAdmin(): SupabaseClient | null {
  const config = useRuntimeConfig()
  const url = (config.public.supabaseProjectUrl as string) || process.env.NUXT_PUBLIC_SUPABASE_URL || ''
  const serviceKey = (config.supabaseServiceRoleKey as string) || process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  if (!isValidSupabaseUrl(url) || !serviceKey) return null
  return createClient(url.trim(), serviceKey, { auth: { persistSession: false } })
}

export function getSupabaseAnon(): SupabaseClient | null {
  const config = useRuntimeConfig()
  const url = (config.public.supabaseProjectUrl as string) || process.env.NUXT_PUBLIC_SUPABASE_URL || ''
  const anon =
    (config.public.supabaseClientKey as string) ||
    process.env.NUXT_SUPABASE_PUBLIC_KEY ||
    process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY ||
    ''
  if (!isValidSupabaseUrl(url) || !isPublicSupabaseKey(anon)) return null
  return createClient(url.trim(), anon.trim(), { auth: { persistSession: false } })
}

/** Verify bearer token and return user id, or null. */
export async function getUserIdFromEvent(event: any): Promise<string | null> {
  try {
    const auth = getHeader(event, 'authorization') || ''
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null
    if (!token) return null
    const anon = getSupabaseAnon()
    if (!anon) return null
    const { data, error } = await anon.auth.getUser(token)
    if (error || !data.user) return null
    return data.user.id
  } catch {
    return null
  }
}

export function apiError(code: string, message: string, status = 400): never {
  throw createError({ statusCode: status, data: { error: { code, message } } })
}

export function requireSupabaseAdmin() {
  const client = getSupabaseAdmin()
  if (!client) apiError('SUPABASE_NOT_CONFIGURED', 'Supabase is not configured. Set NUXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.', 503)
  return client!
}
