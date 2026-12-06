// Client Supabase singleton (publishable/anon key only — secret key stays server-side)
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { isPublicSupabaseKey, isValidSupabaseUrl } from '~/utils/supabase-config'

let client: SupabaseClient | null = null

function readPublicConfig() {
  const config = useRuntimeConfig()
  return {
    url: String(config.public.supabaseProjectUrl || '').trim(),
    key: String(config.public.supabaseClientKey || '').trim()
  }
}

export function useSupabaseClient(): SupabaseClient | null {
  if (client) return client
  const { url, key } = readPublicConfig()
  if (!isValidSupabaseUrl(url) || !isPublicSupabaseKey(key)) return null
  client = createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  })
  return client
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = readPublicConfig()
  return isValidSupabaseUrl(url) && isPublicSupabaseKey(key)
}
