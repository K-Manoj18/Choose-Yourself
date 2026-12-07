<template>
  <div class="mx-auto max-w-3xl space-y-5">
    <NuxtLink to="/activities" class="cyber-button cyber-button--ghost cyber-button--sm">← All activities</NuxtLink>

    <div v-if="loading" class="cyber-panel p-6 text-sm text-muted" role="status">Loading activity record…</div>
    <div v-else-if="!activity" class="cyber-panel p-6" role="alert">Activity not found.</div>

    <template v-else>
      <section class="cyber-panel cyber-panel--hero p-6">
        <div class="flex items-start gap-4">
          <span
            class="quest-card__icon !h-14 !w-14 !rounded-2xl border border-cyber-line shadow-sm"
            :style="{
              backgroundColor: getActivityVisual(activity.name, activity.category, activity.icon, activity.color).badgeBg,
              color: getActivityVisual(activity.name, activity.category, activity.icon, activity.color).labelColor
            }"
            aria-hidden="true"
          >
            <ActivityIcon :icon="getActivityIcon(activity.name, activity.category, activity.icon)" class="h-7 w-7" />
          </span>
          <div class="min-w-0 flex-1">
            <h1 class="font-display text-2xl font-bold text-cyber-ink sm:text-3xl">{{ activity.name }}</h1>
            <p class="quest-card__meta">
              {{ activity.category || 'General' }} · {{ scheduleLabel }}
              <span v-if="activity.target_value"> · {{ activity.target_value }} {{ activity.target_unit || '' }}</span>
            </p>
            <p v-if="activity.description" class="mt-2 text-sm leading-relaxed text-muted">{{ activity.description }}</p>
          </div>
        </div>

        <div class="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <StatTile label="Current streak" :value="stats.current_streak" accent="warning" />
          <StatTile label="Longest" :value="stats.longest_streak" accent="cyan" />
          <StatTile label="Completions" :value="stats.total_completions" accent="success" />
          <StatTile label="XP earned" :value="stats.total_completions * XP_PER_COMPLETION" />
        </div>
      </section>

      <p v-if="actionError" class="cyber-panel p-3 text-sm text-cyber-danger" role="alert">{{ actionError }}</p>

      <section class="cyber-panel p-5">
        <div class="flex items-center justify-between gap-2">
          <span class="cyber-eyebrow">Completion history</span>
          <span class="font-mono-ui text-xs text-dim">{{ completions.length }} entries</span>
        </div>

        <ul v-if="completions.length > 0" class="mt-3 space-y-2">
          <li
            v-for="c in completions"
            :key="c.completion_date"
            class="flex items-center justify-between gap-3 rounded-xl border border-cyber-line bg-cyber-panel-2/60 px-3.5 py-2.5"
          >
            <span class="font-mono-ui text-xs font-medium text-cyber-ink">{{ formatDate(c.completion_date) }}</span>
            <button type="button" class="cyber-button cyber-button--ghost cyber-button--sm !text-cyber-danger" @click="undo(c.completion_date)">
              Undo
            </button>
          </li>
        </ul>
        <p v-else class="mt-2 text-sm text-muted">No completions yet. Your first entry starts the streak.</p>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import ActivityIcon from '~/components/cyber/ActivityIcon.vue'
import StatTile from '~/components/cyber/StatTile.vue'
import { XP_PER_COMPLETION } from '~/utils/progression'
import { getActivityIcon, getActivityVisual } from '~/utils/activityVisuals'
import type { Activity } from '~/utils/types'

definePageMeta({ layout: 'default' })

interface CompletionRow {
  completion_date: string
}

const route = useRoute()
const { init, authHeader } = useAuth()
const loading = ref(true)
const actionError = ref('')
const activity = ref<Activity | null>(null)
const completions = ref<CompletionRow[]>([])
const stats = ref({ current_streak: 0, longest_streak: 0, total_completions: 0 })

const scheduleLabel = computed(() => {
  const a = activity.value
  if (!a) return ''
  if (a.schedule_type === 'daily') return 'Daily'
  if (a.schedule_type === 'once') return 'One-time'
  const names = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  return (a.scheduled_days || []).map((d) => names[d]).filter(Boolean).join(' · ') || 'Selected days'
})

async function load() {
  const id = route.params.id as string
  const [detail, stat] = await Promise.all([
    $fetch<{ activity: Activity; completions: CompletionRow[] }>(`/api/v1/activities/${id}`, { headers: authHeader() }),
    $fetch<{ current_streak: number; longest_streak: number; total_completions: number }>(`/api/v1/activities/${id}/stats`, {
      headers: authHeader()
    })
  ])
  activity.value = detail.activity
  completions.value = detail.completions || []
  stats.value = {
    current_streak: stat.current_streak,
    longest_streak: stat.longest_streak,
    total_completions: stat.total_completions
  }
}

async function undo(date: string) {
  actionError.value = ''
  try {
    const id = route.params.id as string
    await $fetch(`/api/v1/activities/${id}/completions/${date}`, { method: 'DELETE', headers: authHeader() })
    await load()
  } catch (e: unknown) {
    actionError.value = normErr(e)
  }
}

function formatDate(date: string) {
  return new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  })
}

onMounted(async () => {
  try {
    await init()
    await load()
  } catch (e: unknown) {
    actionError.value = normErr(e)
  } finally {
    loading.value = false
  }
})
</script>
