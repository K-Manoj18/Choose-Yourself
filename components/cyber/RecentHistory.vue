<template>
  <section class="cyber-panel p-5" aria-label="Recent activity">
    <div class="flex items-center justify-between gap-2">
      <span class="cyber-eyebrow">Recent activity</span>
      <span class="font-mono-ui text-xs text-dim">{{ items.length }} logged</span>
    </div>

    <ul v-if="items.length > 0" class="mt-3 space-y-1.5">
      <li v-for="item in items" :key="item.id">
        <NuxtLink
          :to="`/activities/${item.activity_id}`"
          class="flex items-center gap-3 rounded-xl border border-transparent px-2.5 py-2 transition-colors hover:border-cyber-line hover:bg-cyber-panel-2"
        >
          <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-cyber-line bg-cyber-panel-2 text-cyber-primary" aria-hidden="true">
            <ActivityIcon :icon="getActivityIcon(item.name, null, item.icon)" class="h-4 w-4" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-cyber-ink">{{ item.name }}</p>
            <p class="text-xs text-dim">{{ relativeDate(item.completion_date) }}</p>
          </div>
          <span class="shrink-0 rounded-full bg-cyber-primary/10 px-2 py-0.5 font-mono-ui text-xs font-semibold text-cyber-primary dark:bg-cyber-cyan/10 dark:text-cyber-cyan">
            +{{ XP_PER_COMPLETION }} XP
          </span>
        </NuxtLink>
      </li>
    </ul>
    <p v-else class="mt-3 text-sm leading-relaxed text-muted">No completions logged yet. Complete an activity to see your history here.</p>
  </section>
</template>

<script setup lang="ts">
import ActivityIcon from '~/components/cyber/ActivityIcon.vue'
import { getActivityIcon } from '~/utils/activityVisuals'
import { XP_PER_COMPLETION } from '~/utils/progression'

export interface RecentItem {
  id: string
  activity_id: string
  name: string
  icon: string | null
  completion_date: string
  completed_at: string
}

defineProps<{ items: RecentItem[] }>()

function relativeDate(date: string) {
  const today = new Date().toISOString().slice(0, 10)
  const diff = Math.round((Date.parse(today + 'T00:00:00Z') - Date.parse(date + 'T00:00:00Z')) / 86400000)
  if (diff <= 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff < 7) return `${diff} days ago`
  return new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  })
}
</script>
