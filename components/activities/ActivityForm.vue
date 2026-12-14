<template>
  <form class="space-y-4" aria-label="Activity form" @submit.prevent="onSubmit">
    <div v-if="!inModal" class="border-b border-cyber-line pb-4">
      <h2 class="font-display text-2xl font-bold text-cyber-ink">
        {{ initial?.id ? 'Edit activity' : 'New activity' }}
      </h2>
      <p class="mt-1 text-sm text-muted">Track anything you choose — an icon is picked automatically from the title.</p>
    </div>

    <div>
      <label class="label" for="af-name">Activity name *</label>
      <div class="flex items-center gap-2.5">
        <span
          class="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-cyber-line transition-colors"
          :style="{ backgroundColor: autoVisual.badgeBg, color: autoVisual.labelColor }"
          title="Auto-selected icon from title"
          aria-hidden="true"
        >
          <ActivityIcon :icon="autoVisual.icon" class="h-5 w-5" />
        </span>
        <input
          id="af-name"
          v-model="form.name"
          class="cyber-input !rounded-xl !px-4 !py-3 text-base font-medium"
          required
          maxlength="120"
          placeholder="e.g. Morning Run, Study, Watch a movie"
          autofocus
        />
      </div>
    </div>

    <div>
      <label class="label">Schedule *</label>
      <div class="grid grid-cols-3 gap-2">
        <button
          v-for="opt in scheduleOptions"
          :key="opt.value"
          type="button"
          class="rounded-xl border px-3 py-2.5 text-center text-xs font-semibold transition-all sm:text-sm"
          :class="
            form.schedule_type === opt.value
              ? 'border-cyber-primary bg-cyber-primary text-cyber-on-primary shadow-sm'
              : 'border-cyber-line bg-cyber-panel-2 text-cyber-muted hover:border-cyber-line-strong hover:text-cyber-ink'
          "
          @click="form.schedule_type = opt.value"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>

    <div>
      <label class="label" for="af-date">
        {{ form.schedule_type === 'once' ? 'Date *' : 'Start date *' }}
      </label>
      <input id="af-date" v-model="form.start_date" type="date" class="cyber-input !rounded-xl" required />
    </div>

    <fieldset v-if="form.schedule_type === 'selected_days'" class="space-y-2">
      <legend class="label">Active days *</legend>
      <div class="flex flex-wrap gap-1.5">
        <label
          v-for="d in weekdays"
          :key="d.v"
          class="cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all"
          :class="
            form.scheduled_days.includes(d.v)
              ? 'border-cyber-primary bg-cyber-primary text-cyber-on-primary shadow-sm'
              : 'border-cyber-line bg-cyber-panel-2 text-cyber-muted hover:border-cyber-line-strong hover:text-cyber-ink'
          "
        >
          <input v-model="form.scheduled_days" type="checkbox" :value="d.v" class="sr-only" />
          {{ d.label }}
        </label>
      </div>
    </fieldset>

    <p v-if="error || serverError" class="rounded-xl border border-cyber-danger/30 bg-cyber-danger/10 px-3 py-2 text-xs font-medium text-cyber-danger" role="alert">
      {{ error || serverError }}
    </p>

    <div class="pt-1">
      <button
        type="submit"
        class="cyber-button cyber-button--primary w-full !rounded-xl !py-3.5 text-base"
        :disabled="busy"
      >
        {{ busy ? 'Saving…' : initial?.id ? 'Save changes' : 'Create activity' }}
      </button>
      <button
        v-if="!inModal"
        type="button"
        class="mt-2 w-full py-2 text-center text-xs font-medium text-cyber-muted hover:text-cyber-ink"
        @click="$emit('cancel')"
      >
        Cancel
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import ActivityIcon from '~/components/cyber/ActivityIcon.vue'
import { getActivityVisual } from '~/utils/activityVisuals'

const props = withDefaults(
  defineProps<{
    initial?: Record<string, any> | null
    inModal?: boolean
    busy?: boolean
    serverError?: string
  }>(),
  { initial: null, inModal: false, busy: false, serverError: '' }
)

const emit = defineEmits<{
  (e: 'save', payload: Record<string, unknown>): void
  (e: 'cancel'): void
}>()

const scheduleOptions = [
  { value: 'daily', label: 'Daily' },
  { value: 'selected_days', label: 'Weekdays' },
  { value: 'once', label: 'One-time' }
]

const weekdays = [
  { v: 1, label: 'Mon' },
  { v: 2, label: 'Tue' },
  { v: 3, label: 'Wed' },
  { v: 4, label: 'Thu' },
  { v: 5, label: 'Fri' },
  { v: 6, label: 'Sat' },
  { v: 7, label: 'Sun' }
]

const today = new Date().toISOString().slice(0, 10)
const form = reactive({
  name: (props.initial?.name as string) || '',
  schedule_type: ((props.initial?.schedule_type as string) || 'daily') as string,
  start_date: ((props.initial?.start_date as string) || today).slice(0, 10),
  scheduled_days: [...(((props.initial?.scheduled_days as number[]) || []) as number[])]
})

const autoVisual = computed(() => getActivityVisual(form.name))
const error = ref('')

function onSubmit() {
  error.value = ''
  if (!form.name.trim()) {
    error.value = 'Activity name is required.'
    return
  }
  if (form.schedule_type === 'selected_days' && form.scheduled_days.length === 0) {
    error.value = 'Choose at least one active weekday.'
    return
  }
  emit('save', {
    name: form.name.trim(),
    schedule_type: form.schedule_type,
    start_date: form.start_date,
    scheduled_days: form.schedule_type === 'selected_days' ? form.scheduled_days : null,
    icon: autoVisual.value.icon,
    category: null,
    color: autoVisual.value.color,
    description: null,
    target_type: 'none',
    target_value: null,
    target_unit: null
  })
}
</script>
