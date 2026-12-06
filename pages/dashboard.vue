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
      <!-- 1. Signature Violet Player Hero + Daily Progress Ring (Desktop top; Mobile shows compact sheet first or stacked cleanly) -->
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
        <div v-else class="hero-violet-card p-6" aria-hidden="true">
          <div class="flex items-center gap-3">
            <div class="h-14 w-14 rounded-full bg-white/20" />
            <div class="flex-1 space-y-2">
              <div class="h-3 w-24 rounded bg-white/25" />
              <div class="h-5 w-40 rounded bg-white/25" />
            </div>
          </div>
          <div class="mt-5 h-24 rounded-2xl bg-white/15" />
        </div>

        <DailySummary :summary="summary" />
      </section>

      <!-- Milestone celebration -->
      <MilestoneCelebration v-if="milestoneStreak" :streak="milestoneStreak" @close="milestoneStreak = 0" />

      <!-- 2. Main Crisp White Sheet (Screen 1 & 3 aesthetic) + Sidebar -->
      <div class="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <section class="cyber-panel p-5 sm:p-6" aria-label="Daily activities">
          <!-- Sheet handle pill on mobile -->
          <div class="mx-auto mb-4 h-1 w-10 rounded-full bg-cyber-line sm:hidden" aria-hidden="true" />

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
                {{ summary.completed }} of {{ summary.scheduled }} activities complete · +{{ XP_PER_COMPLETION }} XP each
              </p>
            </div>

            <div class="flex items-center gap-1 rounded-full border border-cyber-line bg-cyber-panel-2 p-1">
              <button
                type="button"
                class="cyber-button cyber-button--ghost cyber-button--icon !h-8 !w-8 !rounded-full"
                aria-label="Previous day"
                @click="shift(-1)"
              >
                ←
              </button>
              <button
                type="button"
                class="cyber-button cyber-button--ghost cyber-button--sm !rounded-full !px-3"
                :disabled="isToday"
                @click="reset"
              >
                Today
              </button>
              <button
                type="button"
                class="cyber-button cyber-button--ghost cyber-button--icon !h-8 !w-8 !rounded-full"
                aria-label="Next day"
                :disabled="isFuture"
                @click="shift(1)"
              >
                →
              </button>
            </div>
          </div>

          <!-- Inline Quick-Add Pill Bar (Screen 3 "Add a topic to discuss" + circular (+) button) -->
          <form class="mt-4 flex items-center gap-2 rounded-full border border-cyber-line bg-cyber-panel-2/80 py-1.5 pl-4 pr-1.5 transition-colors focus-within:border-cyber-primary" @submit.prevent="onQuickAdd">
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
              class="hidden rounded-full px-2.5 py-1 text-xs font-medium text-cyber-muted hover:text-cyber-primary sm:inline-flex"
              @click="openCreate"
            >
              Options
            </button>
            <button
              type="submit"
              class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cyber-primary text-white shadow-md shadow-cyber-primary/30 transition-transform hover:scale-105 active:scale-95 disabled:opacity-60"
              :disabled="quickBusy"
              aria-label="Add activity"
              :title="quickTitle.trim() ? 'Add daily activity' : 'Open full activity form'"
            >
              <span v-if="quickBusy" class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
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
            <div class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-cyber-primary/10 text-2xl text-cyber-primary dark:text-cyber-ice" aria-hidden="true">
              ✦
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
    <CompletionAnimation :show="celebrate" :streak="celebrateStreak" :activity-name="celebrateName" />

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
const celebrateStreak = ref(0)
const celebrateName = ref('')
const milestoneStreak = ref(0)
const quickTitle = ref('')
const quickBusy = ref(false)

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
    await create({
      name,
      schedule_type: 'daily',
      start_date: selected.value,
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
  try {
    const wasCompleted = !!a.completed
    const levelBefore = player.value?.level ?? 1
    const activityName = a.name || 'Activity'

    if (wasCompleted) await undo(a.id, selected.value)
    else await complete(a.id, selected.value)

    await refresh()

    if (wasCompleted) {
      showNotification('info', `Completion removed: ${activityName}`)
      return
    }

    const updated = items.value.find((item) => item.id === a.id)
    const streak = Number(updated?.current_streak || 0)
    celebrateStreak.value = streak
    celebrateName.value = activityName
    celebrate.value = false
    await nextTick()
    celebrate.value = true

    if ((MILESTONES as readonly number[]).includes(streak)) milestoneStreak.value = streak

    if (player.value && player.value.level > levelBefore) {
      showNotification('success', `Level up — Level ${player.value.level} · ${player.value.rank}`)
    } else {
      showNotification('success', `Completed: ${activityName}`)
    }
  } catch (e: unknown) {
    showNotification('error', normErr(e))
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
