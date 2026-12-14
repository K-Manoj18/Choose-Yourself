<template>
  <div class="flex flex-col gap-5 sm:gap-6">
    <!-- Configuration notice -->
    <div v-if="!configured" class="cyber-panel cyber-panel--glow p-6 text-center" role="note">
      <p class="cyber-eyebrow !text-cyber-warning">Configuration required</p>
      <h2 class="mt-2 font-display text-lg font-bold text-cyber-ink">Supabase is not configured</h2>
      <p class="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-muted">
        The interface works, but persistence and auth need
        <code class="rounded bg-cyber-panel-2 px-1.5 py-0.5 font-mono-ui text-xs text-cyber-primary dark:text-cyber-ice">NUXT_PUBLIC_SUPABASE_URL</code>,
        <code class="rounded bg-cyber-panel-2 px-1.5 py-0.5 font-mono-ui text-xs text-cyber-primary dark:text-cyber-ice">NUXT_SUPABASE_PUBLIC_KEY</code> (publishable key, not a secret key), and
        <code class="rounded bg-cyber-panel-2 px-1.5 py-0.5 font-mono-ui text-xs text-cyber-primary dark:text-cyber-ice">SUPABASE_SERVICE_ROLE_KEY</code>.
        See README → Supabase setup. No mock data is shown as real data.
      </p>
    </div>

    <!-- Load error -->
    <div v-else-if="loadError" class="cyber-panel p-6" role="alert">
      <p class="cyber-eyebrow !text-cyber-danger">Sync interrupted</p>
      <h2 class="mt-2 font-display text-lg font-bold text-cyber-ink">Couldn't load the dashboard</h2>
      <p class="mt-1 text-sm text-muted">{{ loadError }}</p>
      <button type="button" class="cyber-button cyber-button--secondary mt-4" @click="refresh">Retry</button>
    </div>

    <template v-else>
      <!-- 1. Obsidian Studio Player Hero + Daily Progress Ring -->
      <section class="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]" aria-label="Player overview">
        <PlayerStatus
          v-if="player"
          :player="player"
          :current-streak="currentStreak"
          :longest-streak="longestStreak"
          :completed-today="summary.completed"
          :scheduled-today="summary.scheduled"
          :email="user?.email"
        />
        <div v-else class="hero-studio-card p-6" aria-hidden="true">
          <div class="flex items-center gap-3">
            <div class="h-14 w-14 rounded-xl bg-cyber-panel-2" />
            <div class="flex-1 space-y-2">
              <div class="h-3 w-24 rounded bg-cyber-panel-2" />
              <div class="h-5 w-40 rounded bg-cyber-panel-2" />
            </div>
          </div>
          <div class="mt-5 h-24 rounded-xl bg-cyber-panel-2" />
        </div>

        <DailySummary :summary="summary" />
      </section>

      <!-- Milestone celebration -->
      <MilestoneCelebration v-if="milestoneStreak" :streak="milestoneStreak" @close="milestoneStreak = 0" />

      <!-- 2. Main Schedule Ledger + Right Rail -->
      <div class="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_360px]">
        <section class="cyber-panel p-5 sm:p-6" aria-label="Daily activities">
          <!-- Date header + Prev/Today/Next controls -->
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <h1 class="font-display text-xl font-bold text-cyber-ink sm:text-2xl">
                  {{ shortWeekday }}, {{ shortMonthDay }}
                </h1>
                <span v-if="isToday" class="cyber-chip cyber-chip--cyan">Today</span>
                <span v-if="loading" class="cyber-chip cyber-chip--muted">Syncing</span>
              </div>
              <p class="mt-0.5 text-xs text-cyber-muted sm:text-sm">
                {{ summary.completed }} of {{ summary.scheduled }} completed (+{{ XP_PER_COMPLETION }} XP each)
              </p>
            </div>

            <div class="flex items-center gap-1 rounded-lg border border-cyber-line bg-cyber-panel-2 p-1">
              <button
                type="button"
                class="cyber-button cyber-button--ghost cyber-button--icon !h-8 !w-8 !rounded-md"
                aria-label="Previous day"
                @click="shift(-1)"
              >
                ←
              </button>
              <button
                type="button"
                class="cyber-button cyber-button--ghost cyber-button--sm !rounded-md !px-3"
                :disabled="isToday"
                @click="reset"
              >
                Today
              </button>
              <button
                type="button"
                class="cyber-button cyber-button--ghost cyber-button--icon !h-8 !w-8 !rounded-md"
                aria-label="Next day"
                :disabled="isFuture"
                @click="shift(1)"
              >
                →
              </button>
            </div>
          </div>

          <!-- Inline Quick-Add Input Bar -->
          <form class="mt-4 flex items-center gap-2 rounded-xl border border-cyber-line bg-cyber-panel-2/70 py-1.5 pl-4 pr-1.5 transition-colors focus-within:border-cyber-primary" @submit.prevent="onQuickAdd">
            <input
              v-model="quickTitle"
              type="text"
              maxlength="120"
              class="min-w-0 flex-1 bg-transparent text-sm text-cyber-ink placeholder:text-cyber-muted focus:outline-none"
              placeholder="Add an activity for today…"
              aria-label="Quick add activity"
            />
            <button
              type="button"
              class="hidden rounded-lg px-2.5 py-1 text-xs font-medium text-cyber-muted hover:text-cyber-primary sm:inline-flex"
              @click="openCreate"
            >
              Options
            </button>
            <button
              type="submit"
              class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-cyber-primary text-cyber-on-primary shadow-sm transition-colors hover:bg-cyber-primary-deep active:scale-95 disabled:opacity-60"
              :disabled="quickBusy"
              aria-label="Add activity"
              :title="quickTitle.trim() ? 'Add daily activity' : 'Open full activity form'"
            >
              <span v-if="quickBusy" class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
          </form>

          <!-- Activity list -->
          <div v-if="loading && items.length === 0" class="mt-4 space-y-3" aria-busy="true">
            <div v-for="n in 4" :key="n" class="h-20 rounded-2xl bg-cyber-panel-2 animate-pulse-glow" />
          </div>

          <div v-else-if="items.length > 0" class="mt-4 space-y-3">
            <ActivityCard
              v-for="a in items"
              :key="a.id"
              :activity="a"
              :date="selected"
              @toggle="onToggle"
              @edit="startEdit"
              @archive="onArchive"
              @delete="askDelete"
              @open="openDetail"
            />
          </div>

          <div v-else class="mt-5 rounded-2xl border border-dashed border-cyber-line bg-cyber-panel-2/40 p-8 text-center">
            <div class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-cyber-primary/10 text-cyber-primary dark:text-cyber-ice" aria-hidden="true">
              <ActivityIcon icon="sparkles" class="h-6 w-6" />
            </div>
            <h3 class="mt-3 font-display text-lg font-bold text-cyber-ink">No activities for this date</h3>
            <p class="mx-auto mt-1 max-w-md text-sm leading-relaxed text-muted">
              Type an activity above or click below — "Watch a movie", "Read 10 pages", "Exercise 30 min", anything you choose.
            </p>
            <button type="button" class="cyber-button cyber-button--primary mt-4" @click="openCreate">+ Create activity</button>
          </div>
        </section>

        <aside class="space-y-5" aria-label="Progress panels">
          <WeeklyCalendar :days="weekDays" :selected="selected" :today="today" @select="selectDate" />
          <RecentHistory :items="recent" />
        </aside>
      </div>

      <Achievements :items="achievements" wide />
    </template>

    <!-- Completion & Streak animation -->
    <CompletionAnimation :key="celebrateTrigger" :show="celebrate" :trigger="celebrateTrigger" :streak="celebrateStreak" :activity-name="celebrateName" />

    <!-- Delete confirmation -->
    <div v-if="toDelete" class="cyber-modal-backdrop" role="dialog" aria-modal="true" aria-label="Delete activity">
      <div class="cyber-modal space-y-3">
        <p class="cyber-eyebrow !text-cyber-danger">Destructive action</p>
        <h2 class="font-display text-lg font-bold text-cyber-ink">Delete "{{ toDelete.name }}"?</h2>
        <p class="text-sm leading-relaxed text-muted">
          History will be permanently removed. Prefer <strong class="text-cyber-ink">Archive</strong> to keep history while hiding it from the dashboard.
        </p>
        <div class="flex flex-wrap gap-2 pt-1">
          <button type="button" class="cyber-button cyber-button--secondary" @click="toDelete = null">Cancel</button>
          <button type="button" class="cyber-button cyber-button--ghost" @click="archiveFromModal">Archive instead</button>
          <button type="button" class="cyber-button cyber-button--danger" @click="onDelete">Delete forever</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import ActivityCard from '~/components/activities/ActivityCard.vue'
import ActivityIcon from '~/components/cyber/ActivityIcon.vue'
import DailySummary from '~/components/tracking/DailySummary.vue'
import CompletionAnimation from '~/components/gamification/CompletionAnimation.vue'
import MilestoneCelebration from '~/components/gamification/MilestoneCelebration.vue'
import PlayerStatus from '~/components/cyber/PlayerStatus.vue'
import WeeklyCalendar from '~/components/cyber/WeeklyCalendar.vue'
import Achievements from '~/components/cyber/Achievements.vue'
import RecentHistory from '~/components/cyber/RecentHistory.vue'
import { XP_PER_COMPLETION, type Achievement, type PlayerProgress } from '~/utils/progression'
import { addDays, isValidDateString, isoWeekday, todayInTimezone } from '~/utils/dates'
import type { Activity, CalendarDay, DashboardSummary, RecentCompletion } from '~/utils/types'
import { MILESTONES } from '~/utils/types'
import { getActivityVisual } from '~/utils/activityVisuals'

type DashboardItem = Activity & {
  completed?: boolean
  current_streak?: number
  longest_streak?: number
  is_missed?: boolean
  is_pending?: boolean
}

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

interface DashboardResponse {
  summary: DashboardSummary
  activities: DashboardItem[]
}

interface CalendarResponse {
  days: CalendarDay[]
}

const route = useRoute()
const { user, init, configured } = useAuth()
const { timezone } = usePreferences()
const { complete, undo } = useTracking()
const { create, archive, remove } = useActivities()
const { load: loadDashboard } = useDashboard()
const { load: loadStatistics } = useStatistics()
const { load: loadCalendar } = useCalendar()
const activityModal = useActivityModal()
const { showNotification } = useNotification()

watch(() => activityModal.refreshKey.value, () => {
  refresh()
})

const loading = ref(false)
const loadError = ref('')
const items = ref<DashboardItem[]>([])
const statActivities = ref<StatsActivity[]>([])
const summary = ref<DashboardSummary>({ scheduled: 0, completed: 0, pending: 0, missed: 0, completion_rate: 0 })
const player = ref<PlayerProgress | null>(null)
const achievements = ref<Achievement[]>([])
const recent = ref<RecentCompletion[]>([])
const weekDays = ref<CalendarDay[]>([])
const selected = ref(todayInTimezone('UTC'))
const toDelete = ref<Activity | null>(null)
const celebrate = ref(false)
const celebrateTrigger = ref(0)
const celebrateStreak = ref(0)
const celebrateName = ref('')
const milestoneStreak = ref(0)
const quickTitle = ref('')
const quickBusy = ref(false)
const togglingIds = new Set<string>()

let refreshId = 0

const today = computed(() => todayInTimezone(timezone.value))
const shortWeekday = computed(() =>
  new Date(selected.value + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' })
)
const shortMonthDay = computed(() =>
  new Date(selected.value + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
)
const isToday = computed(() => selected.value === today.value)
const isFuture = computed(() => selected.value >= today.value)

const currentStreak = computed(() => {
  if (statActivities.value.length > 0) {
    return Math.max(0, ...statActivities.value.map((a) => Number(a.current_streak || 0)))
  }
  return Math.max(0, ...items.value.map((a) => Number(a.current_streak || 0)))
})

const longestStreak = computed(() => {
  if (statActivities.value.length > 0) {
    return Math.max(0, ...statActivities.value.map((a) => Number(a.longest_streak || 0)))
  }
  return Math.max(0, ...items.value.map((a) => Number(a.longest_streak || 0)))
})

function startOfWeek(date: string) {
  return addDays(date, -(isoWeekday(date) - 1))
}

function shift(days: number) {
  selected.value = addDays(selected.value, days)
  void refresh()
}

function reset() {
  selected.value = today.value
  void refresh()
}

function selectDate(date: string) {
  selected.value = date
  void refresh()
}

async function refresh() {
  if (!configured.value) return
  const requestId = ++refreshId
  loading.value = true
  loadError.value = ''
  const date = selected.value
  try {
    const from = startOfWeek(date)
    const to = addDays(from, 6)
    const [dash, stats, calendar] = await Promise.all([
      loadDashboard(date, timezone.value),
      loadStatistics(timezone.value),
      loadCalendar(from, to)
    ])

    if (requestId !== refreshId) return

    const d = dash as unknown as DashboardResponse
    summary.value = d.summary
    items.value = d.activities

    const s = stats as unknown as StatisticsResponse
    player.value = s.player
    achievements.value = s.achievements || []
    recent.value = s.recent || []
    statActivities.value = s.activities || []

    const c = calendar as unknown as CalendarResponse
    weekDays.value = c.days || []
  } catch (e: unknown) {
    if (requestId === refreshId) loadError.value = normErr(e)
  } finally {
    if (requestId === refreshId) loading.value = false
  }
}

async function onQuickAdd() {
  const name = quickTitle.value.trim()
  if (!name) {
    openCreate()
    return
  }
  quickBusy.value = true
  try {
    const vis = getActivityVisual(name)
    await create({
      name,
      schedule_type: 'daily',
      start_date: selected.value,
      icon: vis.icon,
      color: vis.color,
      target_type: 'none'
    })
    quickTitle.value = ''
    showNotification('success', `Added: ${name}`)
    await refresh()
  } catch (e: unknown) {
    showNotification('error', normErr(e))
  } finally {
    quickBusy.value = false
  }
}

function openCreate() {
  activityModal.open()
}

function startEdit(a: { id: string } & Record<string, any>) {
  activityModal.open(a)
}

async function onToggle(a: { id: string; name?: string; completed?: boolean } & Record<string, any>) {
  if (togglingIds.has(a.id)) return
  togglingIds.add(a.id)

  const targetDate = selected.value
  const wasCompleted = !!a.completed
  const levelBefore = player.value?.level ?? 1
  const activityName = a.name || 'Activity'

  // Snapshot state for clean rollback if persistence fails
  const idx = items.value.findIndex((item) => item.id === a.id)
  const prevItem = idx >= 0 ? { ...items.value[idx] } : null
  const prevSummary = { ...summary.value }

  // Optimistic UI update so checkmark, card state, and streak respond immediately
  if (idx >= 0) {
    const current = items.value[idx]
    if (wasCompleted) {
      const nextStreak = Math.max(0, Number(current.current_streak || 0) - 1)
      items.value[idx] = { ...current, completed: false, current_streak: nextStreak }
      const nextCompleted = Math.max(0, summary.value.completed - 1)
      const isPast = targetDate < today.value
      summary.value = {
        ...summary.value,
        completed: nextCompleted,
        pending: isPast ? summary.value.pending : summary.value.pending + 1,
        missed: isPast ? summary.value.missed + 1 : summary.value.missed,
        completion_rate: summary.value.scheduled > 0 ? Math.round((nextCompleted / summary.value.scheduled) * 100) : 0
      }
    } else {
      const optimisticStreak = Math.max(1, Number(current.current_streak || 0) + 1)
      items.value[idx] = {
        ...current,
        completed: true,
        is_missed: false,
        current_streak: optimisticStreak,
        longest_streak: Math.max(Number(current.longest_streak || 0), optimisticStreak)
      }
      const nextCompleted = Math.min(summary.value.scheduled || summary.value.completed + 1, summary.value.completed + 1)
      summary.value = {
        ...summary.value,
        completed: nextCompleted,
        pending: current.is_missed ? summary.value.pending : Math.max(0, summary.value.pending - 1),
        missed: current.is_missed ? Math.max(0, summary.value.missed - 1) : summary.value.missed,
        completion_rate: summary.value.scheduled > 0 ? Math.round((nextCompleted / summary.value.scheduled) * 100) : 100
      }

      // Immediately trigger the streak celebration animation without waiting on backend
      celebrateStreak.value = optimisticStreak
      celebrateName.value = activityName
      celebrate.value = true
      celebrateTrigger.value += 1
    }
  } else if (!wasCompleted) {
    celebrateStreak.value = Math.max(1, Number(a.current_streak || 0) + 1)
    celebrateName.value = activityName
    celebrate.value = true
    celebrateTrigger.value += 1
  }

  try {
    const res = wasCompleted
      ? await undo(a.id, targetDate)
      : await complete(a.id, targetDate)

    if (wasCompleted) {
      await refresh()
      showNotification('info', `Completion removed: ${activityName}`)
      return
    }

    const result = res as { current_streak?: number; longest_streak?: number } | null
    if (result && typeof result.current_streak === 'number') {
      celebrateStreak.value = result.current_streak
    }

    await refresh()

    const updated = items.value.find((item) => item.id === a.id)
    const confirmedStreak = Number(updated?.current_streak ?? result?.current_streak ?? 0)
    if ((MILESTONES as readonly number[]).includes(confirmedStreak)) {
      milestoneStreak.value = confirmedStreak
    }

    if (player.value && player.value.level > levelBefore) {
      showNotification('success', `Level up — Level ${player.value.level} · ${player.value.rank}`)
    } else {
      showNotification('success', `Completed: ${activityName}`)
    }
  } catch (e: unknown) {
    // Roll back optimistic state and dismiss animation if save failed
    if (idx >= 0 && prevItem) items.value[idx] = prevItem
    summary.value = prevSummary
    celebrate.value = false
    showNotification('error', normErr(e))
  } finally {
    togglingIds.delete(a.id)
  }
}

async function onArchive(a: { id: string }) {
  try {
    await archive(a.id)
    await refresh()
    showNotification('info', 'Activity archived — history preserved')
  } catch (e: unknown) {
    showNotification('error', normErr(e))
  }
}

function askDelete(a: { id: string } & Record<string, any>) {
  toDelete.value = a as unknown as Activity
}

async function archiveFromModal() {
  const target = toDelete.value
  toDelete.value = null
  if (target) await onArchive(target)
}

async function onDelete() {
  const target = toDelete.value
  if (!target) return
  try {
    await remove(target.id)
    toDelete.value = null
    await refresh()
    showNotification('warning', 'Activity deleted permanently')
  } catch (e: unknown) {
    showNotification('error', normErr(e))
  }
}

function openDetail(a: { id: string }) {
  navigateTo(`/activities/${a.id}`)
}

onMounted(async () => {
  const prefs = usePreferences()
  prefs.load()
  await init()
  if (!user.value && configured.value) return navigateTo('/login')

  const queryDate = route.query.date
  if (typeof queryDate === 'string' && isValidDateString(queryDate)) selected.value = queryDate
  else selected.value = todayInTimezone(timezone.value)

  await refresh()
})
</script>
