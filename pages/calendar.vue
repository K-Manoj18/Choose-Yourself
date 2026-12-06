<template>
  <div class="space-y-5">
    <div>
      <p class="cyber-eyebrow">History</p>
      <h1 class="mt-1 font-display text-3xl font-bold text-cyber-ink">Calendar</h1>
      <p class="mt-1 text-sm text-muted">
        Select any date to inspect or jump directly to that day's activities.
      </p>
    </div>

    <div class="cyber-panel grid gap-3 p-4 sm:flex sm:flex-wrap sm:items-end">
      <div class="flex-1 sm:flex-none">
        <label class="label" for="from">From</label>
        <input id="from" v-model="from" type="date" class="cyber-input sm:!w-auto" aria-label="From date" />
      </div>
      <div class="flex-1 sm:flex-none">
        <label class="label" for="to">To</label>
        <input id="to" v-model="to" type="date" class="cyber-input sm:!w-auto" aria-label="To date" />
      </div>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="cyber-button cyber-button--secondary" @click="load">Load range</button>
        <button type="button" class="cyber-button cyber-button--primary" @click="openSelected">Open {{ selected }} →</button>
      </div>
    </div>

    <div class="grid grid-cols-3 gap-2.5">
      <StatTile label="Days" :value="days.length" />
      <StatTile label="Completions" :value="totals.completed" accent="success" />
      <StatTile label="Perfect days" :value="totals.perfect" accent="cyan" />
    </div>

    <p v-if="loadError" class="cyber-panel p-3 text-sm text-cyber-danger" role="alert">{{ loadError }}</p>

    <div v-if="loading" class="cyber-panel p-6 text-sm text-muted" role="status">Loading calendar…</div>

    <div v-else class="grid grid-cols-2 gap-2.5 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-7">
      <button
        v-for="d in days"
        :key="d.date"
        type="button"
        class="cyber-day min-h-[6.2rem]"
        :class="dayClass(d)"
        :aria-pressed="selected === d.date"
        :aria-label="`${d.date}: ${d.completed} of ${d.scheduled} complete`"
        @click="selected = d.date"
      >
        <div class="flex items-center justify-between gap-1">
          <span class="font-mono-ui text-[0.65rem] font-semibold uppercase text-dim">{{ weekday(d.date) }}</span>
          <span class="font-display text-sm font-bold text-cyber-ink">{{ d.date.slice(5) }}</span>
        </div>
        <span class="cyber-day__bar"><span :style="{ width: `${pct(d)}%` }" /></span>
        <span class="font-mono-ui text-xs text-dim">{{ d.completed }}/{{ d.scheduled }}</span>
        <span
          class="cyber-chip self-start !px-2 !py-0.5 !text-[0.6rem]"
          :class="statusChip(d)"
        >
          {{ statusLabel(d) }}
        </span>
      </button>
    </div>

    <div class="cyber-panel flex flex-wrap items-center gap-x-4 gap-y-2 p-4 text-xs font-medium text-dim">
      <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-cyber-success" /> Complete</span>
      <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-cyber-primary" /> Partial</span>
      <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-cyber-warning" /> Open</span>
      <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-cyber-danger" /> Missed</span>
      <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-cyber-line-strong/40" /> Rest day</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import StatTile from '~/components/cyber/StatTile.vue'
import type { CalendarDay } from '~/utils/types'

definePageMeta({ layout: 'default' })

const { user, init } = useAuth()
const { load: loadCal } = useCalendar()
const today = new Date().toISOString().slice(0, 10)
const from = ref(new Date(Date.now() - 27 * 86400000).toISOString().slice(0, 10))
const to = ref(today)
const selected = ref(today)
const days = ref<CalendarDay[]>([])
const loading = ref(false)
const loadError = ref('')

const totals = computed(() => {
  const completed = days.value.reduce((sum, d) => sum + d.completed, 0)
  const perfect = days.value.filter((d) => d.scheduled > 0 && d.completed >= d.scheduled).length
  return { completed, perfect }
})

onMounted(async () => {
  await init()
  if (!user.value) return navigateTo('/login')
  await load()
})

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    const data = (await loadCal(from.value, to.value)) as unknown as { days: CalendarDay[] }
    days.value = data.days || []
  } catch (e: unknown) {
    loadError.value = normErr(e)
  } finally {
    loading.value = false
  }
}

function pct(d: { scheduled: number; completed: number }) {
  return d.scheduled ? Math.round((d.completed / d.scheduled) * 100) : 0
}

function weekday(date: string) {
  return new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }).slice(0, 2)
}

function dayClass(d: CalendarDay) {
  const classes: string[] = []
  if (selected.value === d.date) classes.push('cyber-day--selected')
  if (d.scheduled === 0) classes.push('cyber-day--empty')
  else if (d.completed >= d.scheduled) classes.push('cyber-day--complete')
  else if (d.completed > 0) classes.push('cyber-day--partial')
  else if (d.date < today) classes.push('cyber-day--missed')
  else classes.push('cyber-day--open')
  return classes
}

function statusLabel(d: CalendarDay) {
  if (d.scheduled === 0) return 'Rest'
  if (d.completed >= d.scheduled) return 'Perfect'
  if (d.completed > 0) return 'Partial'
  if (d.date < today) return 'Missed'
  return 'Open'
}

function statusChip(d: CalendarDay) {
  if (d.scheduled === 0) return 'cyber-chip--muted'
  if (d.completed >= d.scheduled) return 'cyber-chip--success'
  if (d.completed > 0) return 'cyber-chip--cyan'
  if (d.date < today) return 'cyber-chip--danger'
  return 'cyber-chip--warning'
}

function openSelected() {
  navigateTo({ path: '/dashboard', query: { date: selected.value } })
}
</script>
