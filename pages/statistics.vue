<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="font-display text-3xl font-bold text-cyber-ink">Statistics</h1>
        <p class="mt-1 text-sm text-muted">Your real progression, streaks, and completion history.</p>
      </div>
      <span class="cyber-chip cyber-chip--muted tabular-nums">{{ totals.activities }} active</span>
    </div>

    <div v-if="loading" class="cyber-panel p-6 text-sm text-muted" role="status">Loading statistics…</div>
    <p v-else-if="loadError" class="cyber-panel p-3 text-sm text-cyber-danger" role="alert">{{ loadError }}</p>

    <template v-else>
      <PlayerStatus
        v-if="player"
        :player="player"
        :current-streak="currentStreak"
        :longest-streak="longestStreak"
        :completed-today="todayEntry?.completed || 0"
        :scheduled-today="todayEntry?.scheduled || 0"
        :email="user?.email"
      />

      <div class="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatTile label="Active" :value="totals.activities" accent="cyan" />
        <StatTile label="Completions" :value="totals.completions" accent="success" />
        <StatTile label="Current streak" :value="currentStreak" accent="warning" />
        <StatTile label="Archived" :value="totals.archived" hint="History still counts toward XP." />
      </div>

      <div class="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section class="cyber-panel p-5" aria-label="Activity performance">
          <div class="flex items-center justify-between gap-2">
            <span class="cyber-eyebrow">Activity breakdown</span>
            <span class="font-mono-ui text-xs text-dim">{{ list.length }} tracked</span>
          </div>

          <ul v-if="list.length > 0" class="mt-3 space-y-2">
            <li
              v-for="a in list"
              :key="a.id"
              class="flex items-center gap-3 rounded-2xl border border-cyber-line bg-cyber-panel-2/60 px-3.5 py-2.5"
            >
              <span
                class="grid h-9 w-9 shrink-0 place-items-center rounded-full shadow-sm"
                :style="{ backgroundColor: getActivityVisual(a.name).badgeBg, color: getActivityVisual(a.name).labelColor }"
                aria-hidden="true"
              >
                <ActivityIcon :icon="getActivityIcon(a.name, null, a.icon)" class="h-4 w-4" />
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-semibold text-cyber-ink">{{ a.name }}</p>
                <div class="mt-1 flex flex-wrap items-center gap-1.5">
                  <span
                    class="inline-flex items-center rounded-full border px-2 py-0.5"
                    :class="a.current_streak > 0 ? 'border-[#EAB308]/45 bg-[#1F150C] dark:border-[#FACC15]/40 dark:bg-[#FACC15]/15' : 'border-cyber-line bg-cyber-panel'"
                  >
                    <StreakFlame :current="a.current_streak" :longest="a.longest_streak" compact />
                  </span>
                  <span class="cyber-chip cyber-chip--muted !px-2 !py-0.5 !text-[0.65rem]">Best {{ a.longest_streak }}d</span>
                </div>
              </div>
              <div class="text-right">
                <p class="font-mono-ui text-sm font-bold text-cyber-primary dark:text-cyber-cyan">{{ a.total_completions }}</p>
                <p class="text-[0.65rem] uppercase tracking-wider text-dim">done</p>
              </div>
            </li>
          </ul>
          <p v-else class="mt-3 text-sm text-muted">No data yet. Complete an activity to start tracking stats.</p>
        </section>

        <Achievements :items="achievements" />
      </div>

      <div class="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <CalendarHeatmap :days="heat" />
        <RecentHistory :items="recent" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import ActivityIcon from '~/components/cyber/ActivityIcon.vue'
import StatTile from '~/components/cyber/StatTile.vue'
import StreakFlame from '~/components/cyber/StreakFlame.vue'
import PlayerStatus from '~/components/cyber/PlayerStatus.vue'
import Achievements from '~/components/cyber/Achievements.vue'
import CalendarHeatmap from '~/components/tracking/CalendarHeatmap.vue'
import RecentHistory from '~/components/cyber/RecentHistory.vue'
import { getActivityIcon, getActivityVisual } from '~/utils/activityVisuals'
import type { Achievement, PlayerProgress } from '~/utils/progression'
import type { CalendarDay, RecentCompletion } from '~/utils/types'
import { addDays, todayInTimezone } from '~/utils/dates'

definePageMeta({ layout: 'default' })

interface StatsActivity {
  id: string
  name: string
  icon?: string | null
  current_streak: number
  longest_streak: number
  total_completions: number
}

interface StatisticsResponse {
  totals: { activities: number; completions: number; archived: number }
  player: PlayerProgress
  achievements: Achievement[]
  recent: RecentCompletion[]
  activities: StatsActivity[]
}

const { user, init } = useAuth()
const { timezone } = usePreferences()
const { load } = useStatistics()
const { load: loadCal } = useCalendar()

const loading = ref(true)
const loadError = ref('')
const totals = ref({ activities: 0, completions: 0, archived: 0 })
const list = ref<StatsActivity[]>([])
const player = ref<PlayerProgress | null>(null)
const achievements = ref<Achievement[]>([])
const recent = ref<RecentCompletion[]>([])
const heat = ref<CalendarDay[]>([])

const today = computed(() => todayInTimezone(timezone.value))
const todayEntry = computed(() => heat.value.find((d) => d.date === today.value))
const currentStreak = computed(() => Math.max(0, ...list.value.map((a) => a.current_streak || 0)))
const longestStreak = computed(() => Math.max(0, ...list.value.map((a) => a.longest_streak || 0)))

onMounted(async () => {
  await init()
  if (!user.value) return navigateTo('/login')
  try {
    const from = addDays(today.value, -83)
    const [statsRes, calRes] = await Promise.all([
      load(timezone.value),
      loadCal(from, today.value)
    ])
    const s = statsRes as unknown as StatisticsResponse
    totals.value = s.totals
    list.value = s.activities || []
    player.value = s.player
    achievements.value = s.achievements || []
    recent.value = s.recent || []

    const c = calRes as unknown as { days: CalendarDay[] }
    heat.value = (c.days || []).slice(-84)
  } catch (e: unknown) {
    loadError.value = normErr(e)
  } finally {
    loading.value = false
  }
})
</script>
