<template>
  <div
    v-if="visible"
    class="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center px-4"
    role="status"
    aria-label="Activity completed streak animation"
  >
    <div class="relative flex items-center justify-center">
      <!-- Expanding shockwave ring -->
      <span class="completion-burst absolute h-40 w-40 rounded-full border-2 border-[#FF6B35]/60" aria-hidden="true" />
      <span class="completion-burst absolute h-28 w-28 rounded-full border-2 border-white/40" style="animation-delay: 120ms" aria-hidden="true" />

      <!-- Floating ember sparks -->
      <span class="streak-spark absolute -top-4 left-8 h-2 w-2 rounded-full bg-[#FF6B35]" style="animation-delay: 80ms" aria-hidden="true" />
      <span class="streak-spark absolute -top-2 right-10 h-2.5 w-2.5 rounded-full bg-[#FF8A5B]" style="animation-delay: 160ms" aria-hidden="true" />
      <span class="streak-spark absolute top-6 -right-3 h-1.5 w-1.5 rounded-full bg-white" style="animation-delay: 220ms" aria-hidden="true" />
      <span class="streak-spark absolute top-8 -left-3 h-2 w-2 rounded-full bg-[#FF6B35]" style="animation-delay: 140ms" aria-hidden="true" />

      <!-- Streak Celebration Card -->
      <div class="completion-core animate-pop-in relative flex flex-col items-center rounded-3xl border border-[#FF6B35]/45 bg-[#171717]/95 px-7 py-5 text-center backdrop-blur-md">
        <div class="relative grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-[#FF8A5B] via-[#FF6B35] to-[#E85A24] text-white shadow-lg shadow-[#FF6B35]/40">
          <svg class="streak-flame-pop h-9 w-9 drop-shadow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 22c4.4 0 8-3.4 8-7.6 0-2.4-1.2-4.4-3.2-6.1-2.3-1.9-4-4.4-4.4-7.3-.2-1.1-1.6-1.5-2.3-.6-2.3 2.7-2.9 5.2-1.6 7.9-1.5-.3-2.5-1.2-3.1-2.6-.5-1.1-2-1.2-2.6-.1A9.4 9.4 0 0 0 4 14.4C4 18.6 7.6 22 12 22Z"
              fill="currentColor"
            />
            <path
              d="M12 19.4c1.9 0 3.4-1.5 3.4-3.3 0-2-1.7-3.1-3.4-5.2-1.7 2.1-3.4 3.2-3.4 5.2 0 1.8 1.5 3.3 3.4 3.3Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>

        <p class="mt-3 font-display text-xl font-bold text-white">
          {{ streak > 0 ? `${streak} Day Streak!` : 'Completed!' }}
        </p>
        <p class="mt-0.5 max-w-[14rem] truncate text-xs font-medium text-[#A3A3A3]">
          {{ activityName || 'Activity complete' }}
        </p>
        <span class="mt-2 inline-flex items-center gap-1 rounded-full bg-[#FF6B35]/15 px-3 py-0.5 font-mono-ui text-xs font-bold text-[#FF6B35]">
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
    trigger?: number
    streak?: number
    activityName?: string
    xp?: number
  }>(),
  { trigger: 0, streak: 0, activityName: '', xp: XP_PER_COMPLETION }
)

const visible = ref(false)
let t: ReturnType<typeof setTimeout> | null = null

watch(
  () => [props.show, props.trigger] as const,
  ([show], prev) => {
    if (!show) {
      visible.value = false
      if (t) clearTimeout(t)
      return
    }
    if (show && (!prev?.[0] || props.trigger !== prev?.[1])) {
      visible.value = true
      if (t) clearTimeout(t)
      t = setTimeout(() => (visible.value = false), 1400)
    }
  },
  { immediate: true }
)

onUnmounted(() => {
  if (t) clearTimeout(t)
})
</script>
