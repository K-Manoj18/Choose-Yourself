<template>
  <section class="cyber-panel p-5 sm:p-6" role="status" aria-label="Daily summary">
    <div class="flex items-center justify-between gap-3">
      <h2 class="font-display text-base font-bold text-cyber-ink">Daily progress</h2>
      <span class="cyber-chip cyber-chip--cyan tabular-nums">{{ summary.completion_rate }}%</span>
    </div>

    <div class="mt-4 flex items-center gap-5">
      <div
        class="progress-ring shrink-0"
        :style="`--pct:${summary.completion_rate}`"
        role="img"
        :aria-label="`${summary.completed} of ${summary.scheduled} activities complete, ${summary.completion_rate} percent`"
      >
        <div class="progress-ring__content">
          <p class="font-display text-lg font-bold leading-none tabular-nums text-cyber-ink">
            {{ summary.completed }}<span class="text-sm font-medium text-muted">/{{ summary.scheduled }}</span>
          </p>
          <p class="mt-1 text-[0.7rem] font-medium text-dim">Done</p>
        </div>
      </div>

      <div class="min-w-0 flex-1">
        <p class="font-display text-lg font-bold text-cyber-ink">{{ statusTitle }}</p>
        <p class="mt-1 text-sm leading-snug text-muted">{{ statusLine }}</p>
        <div class="mt-3 grid grid-cols-3 gap-2">
          <div>
            <p class="text-sm font-bold tabular-nums text-cyber-success">{{ summary.completed }}</p>
            <p class="text-xs font-medium text-muted">Done</p>
          </div>
          <div>
            <p class="text-sm font-bold tabular-nums text-cyber-warning">{{ summary.pending }}</p>
            <p class="text-xs font-medium text-muted">Open</p>
          </div>
          <div>
            <p class="text-sm font-bold tabular-nums text-cyber-danger">{{ summary.missed }}</p>
            <p class="text-xs font-medium text-muted">Missed</p>
          </div>
        </div>
      </div>
    </div>

    <div class="mt-4 h-2 overflow-hidden rounded-full bg-cyber-panel-2">
      <div
        class="h-full rounded-full bg-gradient-to-r from-cyber-primary to-cyber-cyan transition-all duration-700"
        :style="{ width: `${summary.completion_rate}%` }"
      />
    </div>
    <p class="mt-2 text-xs tabular-nums text-dim">
      +{{ summary.completed * XP_PER_COMPLETION }} XP earned this day
    </p>
  </section>
</template>

<script setup lang="ts">
import { XP_PER_COMPLETION } from '~/utils/progression'

const props = defineProps<{
  summary: { scheduled: number; completed: number; pending: number; missed: number; completion_rate: number }
}>()

const statusTitle = computed(() => {
  if (props.summary.scheduled === 0) return 'Rest day'
  if (props.summary.completion_rate === 100) return 'All done for today'
  if (props.summary.missed > 0) return 'Keep going'
  return 'In progress'
})

const statusLine = computed(() => {
  if (props.summary.scheduled === 0) return 'Nothing scheduled for this day. Add an activity or enjoy a rest day.'
  if (props.summary.completion_rate === 100) return 'Every scheduled activity is complete. Great work.'
  if (props.summary.missed > 0) return `${props.summary.missed} missed · ${props.summary.pending} still open.`
  return `${props.summary.pending} ${props.summary.pending === 1 ? 'activity' : 'activities'} remaining today.`
})
</script>
