// Auth state: Supabase Auth is the only auth (no fake auth).
import type { Session, User } from '@supabase/supabase-js'
import { useSupabaseClient, isSupabaseConfigured } from './useSupabaseClient'

// init() is client-only (called from onMounted). Sharing the in-flight promise
// prevents the layout header and a page from racing and loading data before
// the restored session is available.
let initPromise: Promise<void> | null = null

export function useAuth() {
  const user = useState<User | null>('auth-user', () => null)
  const session = useState<Session | null>('auth-session', () => null)
  const initialized = useState('auth-init', () => false)
  const configured = computed(() => isSupabaseConfigured())

  async function init() {
    if (initialized.value) return
    if (initPromise) return initPromise

    initPromise = (async () => {
      const sb = useSupabaseClient()
      if (!sb) {
        initialized.value = true
        return
      }
      const { data } = await sb.auth.getSession()
      session.value = data.session
      user.value = data.session?.user ?? null
      sb.auth.onAuthStateChange((_evt, s) => {
        session.value = s
        user.value = s?.user ?? null
      })
      initialized.value = true
    })()

    try {
      await initPromise
    } finally {
      initPromise = null
    }
  }

  async function signUp(email: string, password: string) {
    const sb = useSupabaseClient()
    if (!sb) throw new Error('Supabase is not configured. Add NUXT_PUBLIC_SUPABASE_URL and a publishable NUXT_SUPABASE_PUBLIC_KEY.')
    const cleanEmail = email.trim()
    const emailRedirectTo = import.meta.client ? `${window.location.origin}/dashboard` : undefined
    const { data, error } = await sb.auth.signUp({
      email: cleanEmail,
      password,
      options: emailRedirectTo ? { emailRedirectTo } : undefined
    })
    if (error) throw error
    if (data.session) {
      session.value = data.session
      user.value = data.session.user
      initialized.value = true
    }
    const alreadyExists = Boolean(data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0)
    const needsConfirmation = !data.session && !alreadyExists
    return { ...data, alreadyExists, needsConfirmation }
  }

  async function signIn(email: string, password: string) {
    const sb = useSupabaseClient()
    if (!sb) throw new Error('Supabase is not configured.')
    const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password })
    if (error) throw error
    session.value = data.session
    user.value = data.user
    initialized.value = true
    return data
  }

  async function resendConfirmation(email: string) {
    const sb = useSupabaseClient()
    if (!sb) throw new Error('Supabase is not configured.')
    const emailRedirectTo = import.meta.client ? `${window.location.origin}/dashboard` : undefined
    const { error } = await sb.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: emailRedirectTo ? { emailRedirectTo } : undefined
    })
    if (error) throw error
  }

  async function signOut() {
    const sb = useSupabaseClient()
    if (!sb) return
    await sb.auth.signOut()
    user.value = null
    session.value = null
    await navigateTo('/login')
  }

  async function resetPassword(email: string) {
    const sb = useSupabaseClient()
    if (!sb) throw new Error('Supabase is not configured.')
    const redirectTo = import.meta.client ? `${window.location.origin}/login` : undefined
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), redirectTo ? { redirectTo } : undefined)
    if (error) throw error
  }

  function authHeader(): Record<string, string> {
    const token = session.value?.access_token
    return token ? { Authorization: `Bearer ${token}` } : {}
  }

  return { user, session, initialized, configured, init, signUp, signIn, resendConfirmation, signOut, resetPassword, authHeader }
}
