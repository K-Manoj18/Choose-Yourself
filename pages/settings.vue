<template>
  <div class="mx-auto max-w-2xl space-y-5">
    <div>
      <p class="cyber-eyebrow">Preferences</p>
      <h1 class="mt-1 font-display text-3xl font-bold text-cyber-ink">Settings</h1>
      <p class="mt-1 text-sm text-muted">Customize your theme, time zone, and accessibility preferences.</p>
    </div>

    <div class="cyber-panel space-y-5 p-5 sm:p-6">
      <h2 class="font-display text-lg font-bold text-cyber-ink">Appearance & Region</h2>

      <div>
        <label class="label">Theme</label>
        <div class="grid grid-cols-3 gap-2">
          <button
            v-for="opt in themeOptions"
            :key="opt.value"
            type="button"
            class="rounded-xl border px-3 py-2.5 text-center text-xs font-semibold transition-all sm:text-sm"
            :class="
              theme === opt.value
                ? 'border-cyber-primary bg-cyber-primary text-white shadow-sm'
                : 'border-cyber-line bg-cyber-panel-2 text-cyber-muted hover:border-cyber-line-strong hover:text-cyber-ink'
            "
            @click="theme = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <div>
        <label class="label" for="tz">Time zone</label>
        <input id="tz" v-model="tz" class="cyber-input" list="tzs" placeholder="Asia/Kolkata" />
        <datalist id="tzs"><option v-for="z in zones" :key="z" :value="z" /></datalist>
        <p class="mt-1.5 text-xs text-dim">Streaks and dashboard dates use this time zone.</p>
      </div>

      <label class="flex cursor-pointer items-center gap-2.5 rounded-xl border border-cyber-line bg-cyber-panel-2/60 p-3">
        <input id="motion" v-model="motion" type="checkbox" class="cyber-checkbox" />
        <div>
          <span class="block text-sm font-medium text-cyber-ink">Reduced motion</span>
          <span class="block text-xs text-dim">Minimizes animations and transitions.</span>
        </div>
      </label>

      <div class="flex items-center gap-3">
        <button type="button" class="cyber-button cyber-button--primary" @click="save">Save preferences</button>
        <p v-if="msg" class="text-sm font-medium text-cyber-success" role="status">{{ msg }}</p>
      </div>
    </div>

    <div class="cyber-panel space-y-3 p-5 sm:p-6">
      <h2 class="font-display text-lg font-bold text-cyber-ink">Account</h2>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <p class="font-mono-ui text-sm text-cyber-primary dark:text-cyber-cyan">{{ user?.email || 'Not signed in' }}</p>
        <button type="button" class="cyber-button cyber-button--secondary cyber-button--sm" @click="signOut">Log out</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ThemePref } from '~/composables/usePreferences'

definePageMeta({ layout: 'default' })

const themeOptions: Array<{ value: ThemePref; label: string }> = [
  { value: 'light', label: '☀️ Light' },
  { value: 'dark', label: '🌙 Dark' },
  { value: 'system', label: '💻 System' }
]

const { user, init, signOut } = useAuth()
const { timezone, theme, reducedMotion, setTheme, setTimezone, setReducedMotion, load } = usePreferences()
const tz = ref('UTC')
const motion = ref(false)
const msg = ref('')
const zones: string[] =
  (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.('timeZone')?.slice(0, 200) || [
    'UTC',
    'Asia/Kolkata',
    'America/New_York',
    'Europe/London'
  ]

onMounted(async () => {
  load()
  await init()
  tz.value = timezone.value
  motion.value = reducedMotion.value
})

watch(theme, (v) => setTheme(v))
watch(motion, (v) => setReducedMotion(v))

function save() {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz.value })
  } catch {
    msg.value = 'Invalid time zone. Keeping previous value.'
    return
  }
  setTimezone(tz.value)
  msg.value = 'Preferences saved.'
}
</script>
