<template>
  <span
    class="streak-flame"
    :class="{ 'streak-flame--active': current > 0, 'streak-flame--muted': current === 0 }"
    :title="title"
  >
    <svg class="streak-flame__icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 22c4.4 0 8-3.4 8-7.6 0-2.4-1.2-4.4-3.2-6.1-2.3-1.9-4-4.4-4.4-7.3-.2-1.1-1.6-1.5-2.3-.6-2.3 2.7-2.9 5.2-1.6 7.9-1.5-.3-2.5-1.2-3.1-2.6-.5-1.1-2-1.2-2.6-.1A9.4 9.4 0 0 0 4 14.4C4 18.6 7.6 22 12 22Z"
        fill="currentColor"
        opacity="0.92"
      />
      <path d="M12 19.4c1.9 0 3.4-1.5 3.4-3.3 0-2-1.7-3.1-3.4-5.2-1.7 2.1-3.4 3.2-3.4 5.2 0 1.8 1.5 3.3 3.4 3.3Z" fill="var(--cyber-panel)" opacity="0.55" />
    </svg>
    <span>{{ current }}</span>
    <span v-if="!compact" class="text-xs font-normal">day streak</span>
    <span v-if="!compact && longest > current" class="text-xs text-dim">best {{ longest }}</span>
  </span>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{ current: number; longest?: number; compact?: boolean }>(),
  { longest: 0, compact: false }
)

const title = computed(() =>
  props.longest > 0
    ? `Current streak: ${props.current} days. Best: ${props.longest} days.`
    : `Current streak: ${props.current} days.`
)
</script>
