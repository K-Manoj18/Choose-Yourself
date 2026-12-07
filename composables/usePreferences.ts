// Preferences: theme, timezone, reduced motion (localStorage, never restricts activities)
export type ThemePref = 'light' | 'dark' | 'system'

export function usePreferences() {
  const theme = useState<ThemePref>('pref-theme', () => 'dark')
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

  function runAnimatedThemeChange(updateFn: () => void, event?: MouseEvent) {
    if (!import.meta.client || reducedMotion.value) {
      updateFn()
      return
    }

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> }
    }

    if (typeof doc.startViewTransition === 'function') {
      const x = event ? event.clientX : window.innerWidth - 48
      const y = event ? event.clientY : 32
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      )

      document.documentElement.classList.add('theme-vt-active')
      const transition = doc.startViewTransition(() => {
        updateFn()
      })

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`
              ]
            },
            {
              duration: 450,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)'
            }
          )
        })
        .catch(() => { /* ignore */ })

      transition.finished.finally(() => {
        document.documentElement.classList.remove('theme-vt-active')
      })
      return
    }

    // Fallback smooth color transition when View Transitions API is unavailable
    document.documentElement.classList.add('theme-transitioning')
    updateFn()
    window.setTimeout(() => {
      document.documentElement.classList.remove('theme-transitioning')
    }, 380)
  }

  function setTheme(t: ThemePref, event?: MouseEvent) {
    if (theme.value === t) {
      apply()
      return
    }
    runAnimatedThemeChange(() => {
      theme.value = t
      if (import.meta.client) localStorage.setItem('cy-theme', t)
      apply()
    }, event)
  }

  function toggleTheme(event?: MouseEvent) {
    const next = isDark.value ? 'light' : 'dark'
    setTheme(next, event)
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
