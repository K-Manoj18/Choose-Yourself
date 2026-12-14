<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="font-display text-3xl font-bold text-cyber-ink">My Activities</h1>
        <p class="mt-1 text-sm text-muted">Search, filter, edit, or archive any activity.</p>
      </div>
      <button type="button" class="cyber-button cyber-button--primary hidden md:inline-flex" @click="activityModal.open()">
        + Add activity
      </button>
    </div>

    <div class="cyber-panel grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
      <input v-model="q" class="cyber-input" placeholder="Search by name…" aria-label="Search activities" />
      <select v-model="catFilter" class="cyber-input" aria-label="Filter by label">
        <option value="">All labels</option>
        <option value="__none__">Unlabeled</option>
        <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
      </select>
      <select v-model="statusFilter" class="cyber-input" aria-label="Filter by status">
        <option value="">Active + archived</option>
        <option value="active">Active only</option>
        <option value="archived">Archived only</option>
      </select>
      <select v-model="sort" class="cyber-input" aria-label="Sort activities">
        <option value="newest">Newest first</option>
        <option value="name">Name A–Z</option>
      </select>
    </div>

    <p v-if="actionError" class="cyber-panel p-3 text-sm text-cyber-danger" role="alert">{{ actionError }}</p>

    <div v-if="loading" class="cyber-panel p-6 text-sm text-muted" role="status">Loading activities…</div>

    <div v-else-if="filtered.length === 0" class="cyber-panel p-8 text-center">
      <div class="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-cyber-line bg-cyber-panel-2 text-cyber-primary dark:text-cyber-cyan" aria-hidden="true">
        <ActivityIcon icon="sparkles" class="h-6 w-6" />
      </div>
      <p class="mt-3 font-display text-lg font-bold text-cyber-ink">No activities match</p>
      <p class="mt-1 text-sm text-muted">Try clearing filters, or create a new activity.</p>
      <button type="button" class="cyber-button cyber-button--primary mt-4" @click="activityModal.open()">+ New activity</button>
    </div>

    <div v-else class="grid gap-3 md:grid-cols-2">
      <article
        v-for="a in filtered"
        :key="a.id"
        class="quest-card p-4"
      >
        <div class="flex items-start gap-3">
          <span
            class="quest-card__icon"
            :style="{ backgroundColor: visual(a).badgeBg, color: visual(a).labelColor }"
            aria-hidden="true"
          >
            <ActivityIcon :icon="visual(a).icon" class="h-5 w-5" />
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                <p class="min-w-0 max-w-full truncate font-display text-base font-bold text-cyber-ink">{{ a.name }}</p>
                <span v-if="a.archived_at" class="cyber-chip cyber-chip--muted shrink-0">Archived</span>
                <span v-else class="cyber-chip cyber-chip--success shrink-0">Active</span>
              </div>
              <span
                class="inline-flex shrink-0 items-center rounded-md border px-2 py-0.5"
                :class="
                  streakFor(a.id) > 0
                    ? 'border-[#EAB308]/45 bg-[#1F150C] dark:border-[#FACC15]/40 dark:bg-[#FACC15]/15'
                    : 'border-cyber-line bg-cyber-panel-2'
                "
                :title="`${streakFor(a.id)} day streak`"
              >
                <StreakFlame :current="streakFor(a.id)" compact />
              </span>
            </div>
            <p class="quest-card__meta">
              <span class="font-semibold" :style="{ color: visual(a).labelColor }">{{ a.category || 'General' }}</span>
              · {{ scheduleLabel(a) }}
              <span v-if="a.target_value"> · {{ a.target_value }} {{ a.target_unit || '' }}</span>
            </p>
            <div class="mt-3 flex flex-wrap gap-2">
              <button type="button" class="rounded-lg border border-cyber-line bg-cyber-panel-2 px-3 py-1 text-xs font-medium text-cyber-ink transition-colors hover:border-cyber-line-strong" @click="openDetail(a)">History</button>
              <button type="button" class="rounded-lg border border-cyber-line bg-cyber-panel-2 px-3 py-1 text-xs font-medium text-cyber-ink transition-colors hover:border-cyber-line-strong" @click="activityModal.open(a)">Edit</button>
              <button v-if="!a.archived_at" type="button" class="rounded-lg border border-cyber-line bg-cyber-panel-2 px-3 py-1 text-xs font-medium text-cyber-muted transition-colors hover:text-cyber-ink" @click="onArchive(a)">Archive</button>
              <button v-else type="button" class="rounded-lg border border-cyber-line bg-cyber-panel-2 px-3 py-1 text-xs font-medium text-cyber-primary transition-colors dark:text-cyber-cyan" @click="onRestore(a)">Restore</button>
              <button type="button" class="rounded-lg border border-cyber-danger/25 bg-cyber-danger/10 px-3 py-1 text-xs font-medium text-cyber-danger transition-colors hover:bg-cyber-danger/20" @click="toDelete = a">Delete</button>
            </div>
          </div>
        </div>
      </article>
    </div>

    <div v-if="toDelete" class="cyber-modal-backdrop" role="dialog" aria-modal="true" aria-label="Delete activity">
      <div class="cyber-modal space-y-3">
        <p class="cyber-eyebrow !text-cyber-danger">Destructive action</p>
        <h2 class="font-display text-lg font-bold text-cyber-ink">Delete "{{ toDelete.name }}"?</h2>
        <p class="text-sm leading-relaxed text-muted">Associated history will also be permanently removed. Archiving keeps history.</p>
        <div class="flex flex-wrap gap-2 pt-1">
          <button type="button" class="cyber-button cyber-button--secondary" @click="toDelete = null">Cancel</button>
          <button type="button" class="cyber-button cyber-button--danger" @click="onDelete">Delete forever</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import ActivityIcon from '~/components/cyber/ActivityIcon.vue'
import StreakFlame from '~/components/cyber/StreakFlame.vue'
import { formatSchedule } from '~/utils/scheduling'
import { getActivityVisual } from '~/utils/activityVisuals'
import type { Activity } from '~/utils/types'

definePageMeta({ layout: 'default' })

const { user, init } = useAuth()
const { timezone } = usePreferences()
const acts = useActivities()
const { load: loadStats } = useStatistics()
const activityModal = useActivityModal()
const { showNotification } = useNotification()

const loading = ref(false)
const q = ref('')
const catFilter = ref('')
const statusFilter = ref('')
const sort = ref('newest')
const toDelete = ref<Activity | null>(null)
const all = ref<Activity[]>([])
const streakMap = ref<Record<string, number>>({})
const actionError = ref('')

onMounted(async () => {
  await init()
  if (!user.value) return navigateTo('/login')
  await loadActivities()
})

async function loadActivities() {
  loading.value = true
  try {
    const [list, stats] = await Promise.all([
      acts.fetchAll(true),
      loadStats(timezone.value).catch(() => null)
    ])
    all.value = list as unknown as Activity[]
    const map: Record<string, number> = {}
    const statsList = (stats as { activities?: Array<{ id: string; current_streak?: number }> } | null)?.activities || []
    for (const item of statsList) {
      map[item.id] = Number(item.current_streak || 0)
    }
    streakMap.value = map
  } finally {
    loading.value = false
  }
}

function streakFor(id: string): number {
  return streakMap.value[id] || 0
}

watch(() => activityModal.refreshKey.value, () => {
  loadActivities()
})

const categories = computed(() => [...new Set(all.value.map((a) => a.category).filter((c): c is string => !!c))])

const filtered = computed(() => {
  let list = [...all.value]
  if (q.value) list = list.filter((a) => a.name.toLowerCase().includes(q.value.toLowerCase()))
  if (catFilter.value === '__none__') list = list.filter((a) => !a.category)
  else if (catFilter.value) list = list.filter((a) => a.category === catFilter.value)
  if (statusFilter.value === 'active') list = list.filter((a) => !a.archived_at)
  if (statusFilter.value === 'archived') list = list.filter((a) => !!a.archived_at)
  if (sort.value === 'name') list.sort((a, b) => a.name.localeCompare(b.name))
  else list.sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
  return list
})

function visual(a: Activity) {
  return getActivityVisual(a.name, a.category, a.icon, a.color)
}

function scheduleLabel(a: Activity) {
  return formatSchedule(a.schedule_type, a.scheduled_days)
}

async function run(action: () => Promise<void>) {
  actionError.value = ''
  try {
    await action()
  } catch (e: unknown) {
    actionError.value = normErr(e)
  }
}

async function reload() {
  all.value = (await acts.fetchAll(true)) as unknown as Activity[]
}

async function onArchive(a: { id: string }) {
  await run(async () => {
    await acts.archive(a.id)
    await reload()
    showNotification('info', 'Activity archived')
  })
}

async function onRestore(a: { id: string }) {
  await run(async () => {
    await acts.restore(a.id)
    await reload()
    showNotification('success', 'Activity restored')
  })
}

async function onDelete() {
  if (!toDelete.value) return
  await run(async () => {
    await acts.remove(toDelete.value!.id)
    toDelete.value = null
    await reload()
    showNotification('warning', 'Activity deleted')
  })
}

function openDetail(a: { id: string }) {
  navigateTo(`/activities/${a.id}`)
}
</script>
