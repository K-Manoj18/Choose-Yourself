<template>
  <section class="cyber-panel p-5">
    <div class="flex items-center justify-between gap-2">
      <span class="cyber-eyebrow">Activity heatmap</span>
      <span class="font-mono-ui text-xs text-dim">{{ days.length }} days</span>
    </div>

    <div class="mt-4 overflow-x-auto pb-1">
      <div class="grid min-w-[340px] grid-flow-col grid-rows-7 gap-1.5" role="img" aria-label="Completion heatmap">
        <div
          v-for="d in days"
          :key="d.date"
          class="heat-cell min-w-[14px]"
          :class="colorFor(d.status)"
          :title="`${d.date}: ${d.completed}/${d.scheduled} complete`"
        />
      </div>
    </div>

    <div class="mt-3 flex items-center justify-end gap-1.5 text-[0.68rem] font-medium text-dim">
      <span>Less</span>
      <span class="heat-cell !h-3 !w-3" />
      <span class="heat-cell heat-cell--partial !h-3 !w-3" />
      <span class="heat-cell heat-cell--complete !h-3 !w-3" />
      <span>More</span>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{ days: Array<{ date: string; scheduled: number; completed: number; status: string }> }>()

function colorFor(status: string) {
  if (status === 'complete') return 'heat-cell--complete'
  if (status === 'partial') return 'heat-cell--partial'
  if (status === 'pending') return 'heat-cell--pending'
  return 'heat-cell--empty'
}
</script>
