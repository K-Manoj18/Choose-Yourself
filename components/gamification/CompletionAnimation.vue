<template>
  <div
    v-if="visible"
    class="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center px-4"
    role="status"
    aria-label="Activity completed streak animation"
  >
    <div class="relative flex items-center justify-center">
      <!-- Expanding shockwave ring -->
      <span class="completion-burst absolute h-40 w-40 rounded-full border-2 border-amber-400/60" aria-hidden="true" />
      <span class="completion-burst absolute h-28 w-28 rounded-full border-2 border-cyber-primary/50" style="animation-delay: 120ms" aria-hidden="true" />

      <!-- Floating ember sparks -->
      <span class="streak-spark absolute -top-4 left-8 h-2 w-2 rounded-full bg-amber-400" style="animation-delay: 80ms" aria-hidden="true" />
      <span class="streak-spark absolute -top-2 right-10 h-2.5 w-2.5 rounded-full bg-orange-500" style="animation-delay: 160ms" aria-hidden="true" />
      <span class="streak-spark absolute top-6 -right-3 h-1.5 w-1.5 rounded-full bg-yellow-300" style="animation-delay: 220ms" aria-hidden="true" />
      <span class="streak-spark absolute top-8 -left-3 h-2 w-2 rounded-full bg-amber-300" style="animation-delay: 140ms" aria-hidden="true" />

      <!-- Streak Celebration Card -->
      <div class="completion-core animate-pop-in relative flex flex-col items-center rounded-3xl border border-amber-400/40 bg-cyber-panel/95 px-7 py-5 text-center backdrop-blur-md">
        <div class="relative grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-white shadow-lg shadow-orange-500/40">
          <svg class="streak-flame-pop h-9 w-9 drop-shadow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 22c4.4 0 8-3.4 8-7.6 0-2.4-1.2-4.4-3.2-6.1-2.3-1.9-4-4.4-4.4-7.3-.2-1.1-1.6-1.5-2.3-.6-2.3 2.7-2.9 5.2-1.6 7.9-1.5-.3-2.5-1.2-3.1-2.6-.5-1.1-2-1.2-2.6-.1A9.4 9.4 0 0 0 4 14.4C4 18.6 7.6 22 12 22Z"
              fill="currentColor"
            />
            <path
              d="M12 19.4c1.9 0 3.4-1.5 3.4-3.3 0-2-1.7-3.1-3.4-5.2-1.7 2.1-3.4 3.2-3.4 5.2 0 1.8 1.5 3.3 3.4 3.3Z"
              fill="#FEF08A"
            />
          </svg>
        </div>

        <p class="mt-3 font-display text-xl font-bold text-cyber-ink">
          {{ streak > 0 ? `${streak} Day Streak!` : 'Completed!' }}
        </p>
        <p class="mt-0.5 max-w-[14rem] truncate text-xs font-medium text-cyber-muted">
          {{ activityName || 'Activity complete' }}
        </p>
        <span class="mt-2 inline-flex items-center gap-1 rounded-full bg-cyber-primary/12 px-3 py-0.5 font-mono-ui text-xs font-bold text-cyber-primary dark:text-cyber-ice">
          +{{ xp }} XP
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { XP_PER_COMPLETION } from '~/utils/progression'

const props = withDefaults(
  defineProps<{
    show: boolean
    streak?: number
    activityName?: string
    xp?: number
  }>(),
  { streak: 0, activityName: '', xp: XP_PER_COMPLETION }
)

const visible = ref(false)
let t: ReturnType<typeof setTimeout> | null = null

watch(
  () => props.show,
  (v, prev) => {
    if (v && !prev) {
      visible.value = true
      if (t) clearTimeout(t)
      t = setTimeout(() => (visible.value = false), 1400)
    }
  }
)

onUnmounted(() => {
  if (t) clearTimeout(t)
})
</script>
