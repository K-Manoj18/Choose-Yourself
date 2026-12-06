// Preferences: theme, timezone, reduced motion (localStorage, never restricts activities)
export type ThemePref = 'light' | 'dark' | 'system'

export function usePreferences() {
  const theme = useState<ThemePref>('pref-theme', () => 'system')
  const timezone = useState<string>('pref-tz', () => 'UTC')
  const reducedMotion = useState<boolean>('pref-motion', () => false)

  const isDark = computed(() => {
    if (!import.meta.client) return true
    if (theme.value === 'dark') return true
    if (theme.value === 'light') return false
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  function load() {
    if (!import.meta.client) return
    try {
      const t = localStorage.getItem('cy-theme') as ThemePref | null
      if (t === 'light' || t === 'dark' || t === 'system') theme.value = t
      const z = localStorage.getItem('cy-timezone')
      if (z) timezone.value = z
      else timezone.value = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
      const m = localStorage.getItem('cy-motion')
      reducedMotion.value = m === 'reduced' || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    } catch { /* ignore */ }
    apply()
  }

  function apply() {
    if (!import.meta.client) return
    const dark = isDark.value
    document.documentElement.classList.toggle('dark', dark)
    document.documentElement.classList.toggle('light', !dark)
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.documentElement.dataset.motion = reducedMotion.value ? 'reduced' : 'full'
  }

  function setTheme(t: ThemePref) {
    theme.value = t
    if (import.meta.client) localStorage.setItem('cy-theme', t)
    apply()
  }

  function toggleTheme() {
    const next = isDark.value ? 'light' : 'dark'
    setTheme(next)
  }

  function setTimezone(z: string) {
    timezone.value = z
    if (import.meta.client) localStorage.setItem('cy-timezone', z)
  }

  function setReducedMotion(v: boolean) {
    reducedMotion.value = v
    if (import.meta.client) localStorage.setItem('cy-motion', v ? 'reduced' : 'full')
    apply()
  }

  return { theme, isDark, timezone, reducedMotion, load, apply, setTheme, toggleTheme, setTimezone, setReducedMotion }
}
