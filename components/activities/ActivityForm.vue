<template>
  <form class="space-y-4" aria-label="Activity form" @submit.prevent="onSubmit">
    <div v-if="!inModal" class="border-b border-cyber-line pb-4">
      <p class="cyber-eyebrow">Activity setup</p>
      <h2 class="mt-1 font-display text-2xl font-bold text-cyber-ink">
        {{ initial?.id ? 'Edit activity' : 'New activity' }}
      </h2>
      <p class="mt-1 text-sm text-muted">Track anything you choose — reading, exercise, movies, study, hobbies.</p>
    </div>

    <div>
      <label class="label" for="af-name">Activity name *</label>
      <input
        id="af-name"
        v-model="form.name"
        class="cyber-input !rounded-xl !px-4 !py-3 text-base font-medium"
        required
        maxlength="120"
        placeholder="e.g. Morning Run, Read 10 pages, Watch a movie"
        autofocus
      />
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
              ? 'border-cyber-primary bg-cyber-primary text-white shadow-md shadow-cyber-primary/25'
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
              ? 'border-cyber-primary bg-cyber-primary text-white shadow-sm'
              : 'border-cyber-line bg-cyber-panel-2 text-cyber-muted hover:border-cyber-line-strong hover:text-cyber-ink'
          "
        >
          <input v-model="form.scheduled_days" type="checkbox" :value="d.v" class="sr-only" />
          {{ d.label }}
        </label>
      </div>
    </fieldset>

    <div>
      <div class="flex items-center justify-between gap-2">
        <label class="label !mb-1.5">Quick label (optional)</label>
        <button
          v-if="form.category"
          type="button"
          class="text-xs font-medium text-cyber-muted hover:text-cyber-ink"
          @click="clearCategory"
        >
          Clear
        </button>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="cat in quickCategories"
          :key="cat.name"
          type="button"
          class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all"
          :style="
            form.category === cat.name
              ? { backgroundColor: cat.color, borderColor: cat.color, color: '#ffffff' }
              : undefined
          "
          :class="
            form.category === cat.name
              ? 'shadow-sm'
              : 'border-cyber-line bg-cyber-panel-2 text-cyber-muted hover:border-cyber-line-strong hover:text-cyber-ink'
          "
          @click="selectCategory(cat)"
        >
          <span aria-hidden="true">{{ cat.icon }}</span>
          <span>{{ cat.name }}</span>
        </button>
      </div>
    </div>

    <div class="pt-0.5">
      <button
        type="button"
        class="inline-flex items-center gap-1.5 text-xs font-semibold text-cyber-primary transition-colors hover:opacity-80 dark:text-cyber-cyan"
        @click="showOptional = !showOptional"
      >
        <span>{{ showOptional ? 'Hide optional details' : '+ Add note, custom icon, or goal target' }}</span>
      </button>
    </div>

    <div v-if="showOptional" class="space-y-3.5 rounded-2xl border border-cyber-line bg-cyber-panel-2/60 p-4 animate-fade-in">
      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <label class="label" for="af-icon">Custom icon / emoji</label>
          <input id="af-icon" v-model="form.icon" class="cyber-input !rounded-xl" maxlength="64" placeholder="🎬, 🏃, 📚" />
        </div>
        <div>
          <label class="label" for="af-custom-cat">Custom label</label>
          <input id="af-custom-cat" v-model="form.category" class="cyber-input !rounded-xl" maxlength="80" placeholder="Anything — or leave blank" />
        </div>
      </div>

      <div>
        <label class="label" for="af-desc">Notes</label>
        <textarea id="af-desc" v-model="form.description" class="cyber-input !rounded-xl" rows="2" maxlength="2000" placeholder="Optional note for this activity" />
      </div>

      <div class="grid gap-3 sm:grid-cols-3">
        <div>
          <label class="label" for="af-tt">Goal target</label>
          <select id="af-tt" v-model="form.target_type" class="cyber-input !rounded-xl">
            <option value="none">None — just done</option>
            <option value="duration">Duration (min)</option>
            <option value="quantity">Quantity (count)</option>
          </select>
        </div>
        <div v-if="form.target_type !== 'none'">
          <label class="label" for="af-tv">Target</label>
          <input id="af-tv" v-model.number="form.target_value" type="number" min="0" step="any" class="cyber-input !rounded-xl" placeholder="e.g. 30" />
        </div>
        <div v-if="form.target_type !== 'none'">
          <label class="label" for="af-tu">Unit</label>
          <input id="af-tu" v-model="form.target_unit" class="cyber-input !rounded-xl" maxlength="32" placeholder="min, pages, reps" />
        </div>
      </div>
    </div>

    <p v-if="error || serverError" class="rounded-xl border border-cyber-danger/30 bg-cyber-danger/10 px-3 py-2 text-xs font-medium text-cyber-danger" role="alert">
      {{ error || serverError }}
    </p>

    <div class="pt-1">
      <button
        type="submit"
        class="cyber-button cyber-button--primary w-full !rounded-2xl !py-3.5 text-base"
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

const quickCategories = [
  { name: 'Workout', icon: '🏋️', color: '#F59E0B' },
  { name: 'Run', icon: '🏃', color: '#0EA5E9' },
  { name: 'Study', icon: '📚', color: '#6366F1' },
  { name: 'Food', icon: '🍱', color: '#EF4444' },
  { name: 'Morning', icon: '⏰', color: '#F97316' }
]

const today = new Date().toISOString().slice(0, 10)
const form = reactive({
  name: (props.initial?.name as string) || '',
  schedule_type: ((props.initial?.schedule_type as string) || 'daily') as string,
  start_date: ((props.initial?.start_date as string) || today).slice(0, 10),
  scheduled_days: [...(((props.initial?.scheduled_days as number[]) || []) as number[])],
  icon: (props.initial?.icon as string) || '',
  category: (props.initial?.category as string) || '',
  color: (props.initial?.color as string) || '',
  description: (props.initial?.description as string) || '',
  target_type: ((props.initial?.target_type as string) || 'none') as string,
  target_value: (props.initial?.target_value as number | null) ?? null,
  target_unit: (props.initial?.target_unit as string) || ''
})

const showOptional = ref(
  Boolean(
    props.initial?.description ||
    props.initial?.icon ||
    (props.initial?.target_type && props.initial?.target_type !== 'none') ||
    props.initial?.target_value
  )
)

const error = ref('')

function selectCategory(cat: { name: string; icon: string; color: string }) {
  if (form.category === cat.name) {
    clearCategory()
  } else {
    form.category = cat.name
    form.icon = cat.icon
    form.color = cat.color
  }
}

function clearCategory() {
  form.category = ''
  form.icon = ''
  form.color = ''
}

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
    icon: form.icon || null,
    category: form.category || null,
    color: form.color || null,
    description: form.description || null,
    target_type: form.target_type,
    target_value: form.target_value || null,
    target_unit: form.target_unit || null
  })
}
</script>
