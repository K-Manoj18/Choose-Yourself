<template>
  <article
    class="quest-card group"
    :class="{ 'quest-card--done': activity.completed, 'quest-card--missed': activity.is_missed }"
    :aria-label="activity.name"
  >
    <div class="flex items-center gap-3">
      <!-- 1. Left Crisp Rounded-Square Checkbox -->
      <button
        type="button"
        class="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors active:scale-90"
        :class="
          activity.completed
            ? 'border-cyber-success bg-cyber-success text-white'
            : 'border-cyber-line-strong/50 bg-cyber-bg text-transparent hover:border-cyber-primary'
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

      <!-- 2. Tonal Square Icon Tile -->
      <div
        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
        :style="{ backgroundColor: visual.badgeBg, color: visual.labelColor }"
        aria-hidden="true"
      >
        <ActivityIcon :icon="visual.icon" class="h-5 w-5" />
      </div>

      <!-- 3. Bold Title + Category/Schedule Meta -->
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <h3
            class="truncate font-display text-sm font-bold text-cyber-ink sm:text-base"
            :class="{ 'line-through opacity-55': activity.completed }"
          >
            {{ activity.name }}
          </h3>
          <span v-if="activity.is_missed" class="cyber-chip cyber-chip--danger !px-1.5 !py-0 !text-[0.65rem]">Missed</span>
        </div>

        <p class="mt-0.5 truncate text-xs text-cyber-muted">
          <span v-if="activity.category" class="font-semibold" :style="{ color: visual.labelColor }">{{ activity.category }} · </span>
          <span>{{ activity.description || targetLabel || scheduleLabel }}</span>
        </p>
      </div>

      <!-- 4. Streak Fire Pill + Target Pill + Actions Menu -->
      <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <span
          class="inline-flex items-center rounded-md border px-2 py-0.5 transition-colors"
          :class="
            streakCount > 0
              ? 'border-cyber-primary/35 bg-cyber-primary/15'
              : 'border-cyber-line bg-cyber-panel-2'
          "
          :title="`${streakCount} day streak`"
        >
          <StreakFlame :current="streakCount" :longest="Number(activity.longest_streak || 0)" compact />
        </span>

        <span
          v-if="targetLabel"
          class="hidden rounded-md border border-cyber-line bg-cyber-panel-2 px-2 py-0.5 font-mono-ui text-xs text-cyber-muted sm:inline-block"
        >
          {{ targetLabel }}
        </span>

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
import ActivityIcon from '~/components/cyber/ActivityIcon.vue'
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
