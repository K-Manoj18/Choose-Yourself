<template>
  <article
    class="quest-card animate-rise group"
    :class="{ 'quest-card--done': activity.completed, 'quest-card--missed': activity.is_missed }"
    :style="{
      '--pastel-bg': visual.pastelBg,
      '--pastel-bg-dark': visual.pastelBgDark,
      '--pastel-border-dark': visual.pastelBorderDark
    }"
    :aria-label="activity.name"
  >
    <div class="flex items-center gap-3.5">
      <!-- 1. Left Circular Pastel Icon Badge -->
      <div
        class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg shadow-sm transition-transform group-hover:scale-105"
        :style="{ backgroundColor: visual.badgeBg, color: visual.labelColor }"
        aria-hidden="true"
      >
        {{ visual.icon }}
      </div>

      <!-- 2. Colored Category Label + Bold Activity Title + Subtitle -->
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <span
            class="truncate text-[0.72rem] font-semibold"
            :style="{ color: visual.labelColor }"
          >
            {{ activity.category || scheduleLabel }}
          </span>
          <span v-if="activity.is_missed" class="cyber-chip cyber-chip--danger !px-1.5 !py-0 !text-[0.6rem]">Missed</span>
        </div>

        <h3
          class="truncate font-display text-sm font-bold text-cyber-ink transition-all sm:text-base"
          :class="{ 'line-through opacity-55': activity.completed }"
        >
          {{ activity.name }}
        </h3>

        <p class="mt-0.5 truncate text-xs text-cyber-muted">
          {{ activity.description || targetLabel || scheduleLabel }}
        </p>
      </div>

      <!-- 3. Right-side Streak Fire Pill + Target Pill + Circular Check Button + Actions Menu -->
      <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <span
          class="inline-flex items-center rounded-full border px-2 py-0.5 transition-colors"
          :class="
            streakCount > 0
              ? 'border-amber-500/30 bg-amber-500/15'
              : 'border-cyber-line bg-white/70 dark:bg-black/20'
          "
          :title="`${streakCount} day streak`"
        >
          <StreakFlame :current="streakCount" :longest="Number(activity.longest_streak || 0)" compact />
        </span>

        <span
          v-if="targetLabel"
          class="hidden rounded-full bg-white/80 px-2.5 py-0.5 font-mono-ui text-[0.68rem] font-medium text-cyber-muted dark:bg-black/25 sm:inline-block"
        >
          {{ targetLabel }}
        </span>

        <button
          type="button"
          class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all active:scale-90"
          :class="
            activity.completed
              ? 'bg-[#60A5FA] text-white shadow-sm shadow-[#60A5FA]/40'
              : 'border-2 border-cyber-line-strong/45 bg-white/80 text-transparent hover:border-cyber-primary dark:bg-cyber-panel-2'
          "
          :disabled="busy"
          :aria-label="activity.completed ? `Undo ${activity.name}` : `Complete ${activity.name}`"
          @click="onToggle"
        >
          <span v-if="busy" class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
          <svg v-else width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M2.5 7.2L5.5 10.2L11.5 3.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <ActivityActionsMenu
          :activity="activity"
          @edit="$emit('edit', activity)"
          @archive="$emit('archive', activity)"
          @delete="$emit('delete', activity)"
          @open="$emit('open', activity)"
        />
      </div>
    </div>

    <p v-if="err" class="mt-2 text-xs text-cyber-danger" role="alert">{{ err }}</p>
  </article>
</template>

<script setup lang="ts">
import ActivityActionsMenu from './ActivityActionsMenu.vue'
import StreakFlame from '~/components/cyber/StreakFlame.vue'
import { formatSchedule } from '~/utils/scheduling'
import { getActivityVisual } from '~/utils/activityVisuals'

export interface CardActivity {
  id: string
  name: string
  description?: string | null
  category?: string | null
  icon?: string | null
  color?: string | null
  target_value?: number | null
  target_unit?: string | null
  completed?: boolean
  current_streak?: number
  longest_streak?: number
  is_missed?: boolean
  is_pending?: boolean
  schedule_type: string
  scheduled_days?: number[] | null
  [key: string]: unknown
}

const props = defineProps<{ activity: CardActivity; date: string }>()
const emit = defineEmits<{
  (e: 'toggle', activity: CardActivity): void
  (e: 'edit', a: CardActivity): void
  (e: 'archive', a: CardActivity): void
  (e: 'delete', a: CardActivity): void
  (e: 'open', a: CardActivity): void
}>()

const busy = ref(false)
const err = ref('')

const streakCount = computed(() => Math.max(0, Number(props.activity.current_streak || 0)))
const scheduleLabel = computed(() => formatSchedule(props.activity.schedule_type, props.activity.scheduled_days))

const targetLabel = computed(() => {
  const value = props.activity.target_value
  if (!value) return ''
  return `${value} ${props.activity.target_unit || ''}`.trim()
})

const visual = computed(() =>
  getActivityVisual(props.activity.name, props.activity.category, props.activity.icon, props.activity.color)
)

async function onToggle() {
  busy.value = true
  err.value = ''
  try {
    emit('toggle', props.activity)
  } finally {
    setTimeout(() => (busy.value = false), 450)
  }
}
</script>
